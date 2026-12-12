# How Anadolu Gözlem Was Built — Architecture & Developer Guide

This document explains how **Anadolu Gözlem** was architected and implemented end-to-end so you can extend, deploy, or reuse any layer of the codebase.

---

## 1. Contract-First Monorepo Architecture

The project is organized as a **pnpm monorepo** with TypeScript project references (`tsconfig.json` -> `lib/*` -> `artifacts/*`).

Instead of manually duplicating API types between frontend and backend, **`lib/api-spec/openapi.yaml`** is the single source of truth:

1. Define every endpoint, query parameter, request body, and response schema in `lib/api-spec/openapi.yaml`.
2. Run `pnpm run codegen` (Orval, configured in `lib/api-spec/orval.config.ts`).
3. Orval automatically generates:
   - **`lib/api-zod/`**: Runtime Zod v4 validation schemas + TypeScript types used by the Express backend.
   - **`lib/api-client-react/`**: Typed TanStack React Query hooks (`useGetOverview`, `useListEvents`, `useLookupNeighborhood`, `useCreateSubscription`, etc.) used by the React frontend.

This guarantees end-to-end type safety: any API change in `openapi.yaml` surfaces immediately at compile time via `pnpm run typecheck`.

---

## 2. Database Schema (PostgreSQL + Drizzle ORM)

Defined in `lib/db/src/schema/monitoring.ts`, the database uses three core tables:

1. **`monitoring_events`**
   - Stores both real-time earthquakes (`category = 'earthquake'`) and ACLED-coded security incidents (`category = 'attack'`).
   - Uses a unique `external_id` column so repeated USGS/EMSC syncs safely upsert/deduplicate without creating duplicate rows.
   - Stores geospatial coordinates (`latitude`, `longitude`), `magnitude`, `depth_km`, `severity`, `province_code` (1–81), `region`, `district`, `neighborhood`, `fault_line_id`, `fatalities`, `actors`, `source`, and `occurred_at`.
2. **`alerts`**
   - Stores active and historical warnings (`earthquake`, `attack`, `fault_advisory`) linked optionally to `event_id`, with severity (`critical`, `high`, `moderate`, `low`) and `active` flag.
3. **`alert_subscriptions`**
   - Persists user-created alert subscriptions scoped to a province, optional district/neighborhood, minimum earthquake magnitude threshold (`min_magnitude`), and category toggles (`include_earthquakes`, `include_attacks`).

Push schema changes to any PostgreSQL instance with:
```bash
pnpm run db:push
```

---

## 3. Geospatial Reference Datasets

All Turkish reference data lives in `artifacts/api-server/src/data/` (and is also exported as standalone JSON under `data-exports/`):

- **`provinces.ts`** (`data-exports/provinces-81.json`): All 81 provinces of Turkey with official license plate codes (`01` Adana through `81` Düzce), Turkish region names (Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu Anadolu, Güneydoğu Anadolu), center coordinates, population, seismic hazard zone, and major districts.
- **`faultLines.ts`** (`data-exports/fault-lines-9.json`): 9 major active tectonic fault systems — Kuzey Anadolu Fay Hattı (KAFH), Marmara Denizi Segmenti, Doğu Anadolu Fay Hattı (DAFH), Batı Anadolu Graben Sistemi, Ölü Deniz Fayı Kuzey Kolu, Tuz Gölü Fay Zonu, Ecemiş Fay Zonu, Karlıova Üçlü Eklemi, and Helen-Kıbrıs Yayı — each with coordinate polylines, slip rate, stress index, max historical magnitude, and affected province codes.
- **`neighborhoods.ts`** (`data-exports/neighborhoods.json`): 163 curated neighborhoods across high-risk and major urban provinces with district, coordinates, and geotechnical soil class (`Zemin Sınıfı`).

### Geospatial Computations (`routes/monitoring.ts`)
- **Haversine Distance**: Computes great-circle distance in kilometers between any clicked map coordinate `(lat, lng)` and provinces, neighborhoods, or recent events.
- **Point-to-Polyline Distance**: Computes shortest distance from any point to each fault line's polyline segments to identify the nearest active tectonic fault and calculate localized seismic exposure.

---

## 4. Live Earthquake Ingestion & Seeding (`services/liveEarthquakes.ts`)

When the API server starts (and whenever a user clicks **"Canlı veriyi çek"** / `POST /api/events/sync`):

1. **USGS Earthquake Hazards API** and **EMSC SeismicPortal API** are queried for recent earthquakes within Turkey's geographic bounding box (`lat: 35.5..42.5`, `lng: 25.5..45.5`).
2. Each incoming quake is matched to the nearest Turkish province (by Haversine distance) and nearest active fault line, translated into Turkish titles/descriptions (e.g., `M 2.2 Deprem — Balıkesir Yakınları`), assigned a severity level based on magnitude, and inserted with `onConflictDoNothing()` on `external_id`.
3. If the database is empty on first boot, a structured Turkish baseline dataset (ACLED-coded security incidents, regional seismic records, and active AFAD-style alerts) is seeded so every view, chart, and filter works immediately.

---

## 5. Interactive Operations Map (`components/ops-map.tsx`)

Built with **Leaflet** directly in React:
- **Basemap**: Free, watermark-free **Esri World Light Gray Base + Reference** tile layers (no API key required).
- **Tectonic Fault Layer**: Renders all 9 fault polylines colored by stress level, with interactive Turkish popups showing fault name, stress score, slip rate, and max historical magnitude.
- **Heatmap Layer**: Supports switching between **Sismik**, **Saldırı**, and **Birleşik** intensity modes using layered radial intensity overlays weighted by magnitude/severity.
- **Click-to-Inspect Neighborhood**: Clicking anywhere on the map calls `GET /api/neighborhoods/lookup?lat=&lng=`, drops a focus pin, and opens the localized neighborhood risk card (nearest neighborhood, soil class, nearest fault distance, and nearby events).

---

## 6. Frontend Architecture, Turkish Localization & AFAD Dedication

- **Routing**: `wouter` with clean client-side routes (`/`, `/cities`, `/cities/:code`, `/neighborhoods`, `/events`, `/alerts`, `/analytics`).
- **State & Data Fetching**: `@tanstack/react-query` hooks generated by Orval, with live cache invalidation when triggering `POST /api/events/sync` or creating/deleting alert subscriptions.
- **Turkish Localization**:
  - All UI copy, navigation, badges, map controls, chart axes, and empty states are authored in natural Turkish.
  - Relative timestamps and formatted dates use `date-fns` with the `tr` locale (`src/lib/aw.ts`).
- **AFAD Dedication**:
  - Top dedication bar (`AFAD'a İthafen: T.C. İçişleri Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı ve tüm arama-kurtarma ekiplerine adanmıştır.` + `ACİL ÇAĞRI: 112`) and persistent sidebar dedication card in `src/components/layout.tsx`.
