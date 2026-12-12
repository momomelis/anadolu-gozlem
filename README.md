# Anadolu Gözlem — Türkiye Gerçek Zamanlı Deprem, Fay Hattı ve Kriz İzleme Platformu

> **AFAD'a İthafen:** Bu platform, T.C. İçişleri Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı (**AFAD**) ve sahadaki tüm arama-kurtarma kahramanlarına ithaf edilmiştir. Acil çağrı: **112**.

Anadolu Gözlem is a full-stack, Turkish-language, ACLED-inspired real-time seismic, tectonic fault-line, and security crisis monitoring web application covering all **81 provinces of Turkey**, **9 major active tectonic fault systems**, and **163 tracked neighborhoods** with click-anywhere risk inspection.

---

## Features

- **Operasyon Haritası (`/`)**: Interactive Leaflet operations map (Esri World Light Gray tiles) with toggleable tectonic fault polylines, seismic/security/combined heatmaps, live event markers, and click-anywhere neighborhood lookup.
- **Canlı Sismik Eşitleme (USGS & EMSC)**: Real-time ingestion of Turkey bounding-box earthquakes from USGS and EMSC public APIs, automatic province & nearest-fault matching, deduplication via `external_id`, and Turkish localization.
- **81 İl Rehberi (`/cities` & `/cities/:code`)**: Complete directory of all 81 Turkish provinces (plate codes 01–81), 7 geographical regions, seismic risk zones, live event counts, and individual province command pages.
- **Mahalle ve Bölgeler (`/neighborhoods`)**: Searchable and map-clickable neighborhood risk profiles with soil class (`Zemin Sınıfı`), nearest active fault distance, and nearby incidents.
- **Olay Kayıtları (`/events`)**: Filterable ACLED-style event ledger for both earthquakes and security incidents, with slide-over technical detail inspection.
- **Uyarı Merkezi (`/alerts`)**: Active critical/high/moderate alerts feed and PostgreSQL-backed alert subscription management by province, district, neighborhood, and minimum magnitude.
- **Analiz ve İstihbarat (`/analytics`)**: Recharts visualizations of 30-day seismic & security trends, regional breakdowns, magnitude distribution, and fault-line stress comparisons.

---

## Repository Structure

```text
anadolu-gozlem/
├── README.md                          # Project overview, setup, and API reference
├── docs/
│   └── HOW_IT_WAS_BUILT.md            # Deep-dive architecture & build walkthrough
├── data-exports/                      # Standalone JSON exports of reference datasets
│   ├── provinces-81.json              # All 81 Turkish provinces (coords, population, risk)
│   ├── fault-lines-9.json             # 9 active tectonic fault lines (polylines, stress)
│   └── neighborhoods.json             # 163 tracked neighborhoods (soil class, districts)
├── artifacts/
│   ├── anatolia-watch/                # Frontend (React 19, Vite 7, Tailwind CSS v4, Leaflet, Recharts)
│   │   ├── index.html                 # Turkish HTML shell & metadata
│   │   ├── vite.config.ts             # Vite config with local /api proxy
│   │   └── src/
│   │       ├── App.tsx                # Wouter routes & React Query provider
│   │       ├── lib/aw.ts              # Turkish labels, severity colors, date-fns tr helpers
│   │       ├── components/
│   │       │   ├── layout.tsx         # App shell, AFAD dedication banner & sidebar card
│   │       │   ├── ops-map.tsx        # Leaflet map, Esri tiles, faults, heatmaps, click lookup
│   │       │   ├── event-row.tsx      # Event list row component
│   │       │   ├── event-detail.tsx   # Slide-over event detail drawer
│   │       │   ├── subscription-form.tsx # Alert subscription form
│   │       │   └── bits.tsx           # Shared KPI, badge, and status UI primitives
│   │       └── pages/
│   │           ├── home.tsx           # Operasyon Haritası (main dashboard)
│   │           ├── cities.tsx         # 81 İl Rehberi
│   │           ├── city-detail.tsx    # Province command view
│   │           ├── neighborhoods.tsx  # Mahalle ve Bölgeler
│   │           ├── events.tsx         # Olay Kayıtları
│   │           ├── alerts.tsx         # Uyarı Merkezi & subscriptions
│   │           └── analytics.tsx      # Analiz ve İstihbarat (Recharts)
│   └── api-server/                    # Backend (Express 5, TypeScript, Drizzle ORM, Pino)
│       ├── build.mjs                  # esbuild production bundler
│       └── src/
│           ├── index.ts               # Server bootstrap & startup sync
│           ├── app.ts                 # Express app, CORS, JSON, Pino logger
│           ├── data/
│           │   ├── provinces.ts       # 81 Turkish provinces dataset
│           │   ├── faultLines.ts      # 9 tectonic fault lines & geometry
│           │   └── neighborhoods.ts   # 163 neighborhoods & soil classes
│           ├── services/
│           │   └── liveEarthquakes.ts # USGS & EMSC live ingestion + Turkish seeding
│           └── routes/
│               ├── health.ts          # GET /api/healthz
│               └── monitoring.ts      # All monitoring, geospatial, alert & analytics routes
├── lib/
│   ├── db/                            # PostgreSQL Drizzle ORM schema & connection
│   │   ├── drizzle.config.ts
│   │   └── src/schema/monitoring.ts   # monitoring_events, alerts, alert_subscriptions
│   ├── api-spec/                      # Single-source-of-truth OpenAPI 3.1 contract
│   │   ├── openapi.yaml
│   │   └── orval.config.ts
│   ├── api-zod/                       # Generated Zod schemas & TypeScript DTOs
│   └── api-client-react/              # Generated TanStack React Query hooks
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── tsconfig.base.json
└── .env.example
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Monorepo | pnpm workspaces, TypeScript 5.9 (project references) |
| Frontend | React 19, Vite 7, Tailwind CSS v4, Wouter, TanStack Query v5, Leaflet, Recharts, `date-fns` (`tr` locale) |
| Backend | Node.js 24, Express 5, Pino structured logging, esbuild |
| Database | PostgreSQL + Drizzle ORM (`drizzle-kit`) |
| API Contract | OpenAPI 3.1 (`lib/api-spec/openapi.yaml`) + Orval codegen -> Zod v4 + React Query hooks |
| Map & Live Data | Esri World Light Gray Base/Reference tiles, USGS Earthquake API, EMSC SeismicPortal API |

---

## Local Setup & Running

### Prerequisites
- **Node.js 20+** (24 recommended)
- **pnpm 9+** (`corepack enable && corepack prepare pnpm@latest --activate`)
- **PostgreSQL 14+**

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and set your PostgreSQL `DATABASE_URL`:
```bash
cp .env.example .env
```

### 3. Push the database schema
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/anadolu_gozlem"
pnpm run db:push
```

### 4. Start the API server and web app (in two terminals)
```bash
# Terminal 1 — Express API Server (port 8080)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/anadolu_gozlem" pnpm run dev:api

# Terminal 2 — React + Vite Web App (port 5173, proxies /api -> localhost:8080)
pnpm run dev:web
```

Open **http://localhost:5173** in your browser. On first startup, the API server automatically seeds the Turkish baseline dataset and syncs live earthquakes from USGS and EMSC.

---

## Useful Scripts

| Command | Description |
| --- | --- |
| `pnpm run dev:api` | Build and run the Express 5 API server on port 8080 |
| `pnpm run dev:web` | Run the Vite dev server on port 5173 with `/api` proxy |
| `pnpm run db:push` | Push Drizzle schema to PostgreSQL |
| `pnpm run codegen` | Regenerate `@workspace/api-zod` and `@workspace/api-client-react` from `lib/api-spec/openapi.yaml` |
| `pnpm run typecheck` | Full TypeScript project-reference typecheck across all packages |
| `pnpm run build` | Typecheck and build all workspaces |

---

## Core API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/healthz` | Health check |
| `GET` | `/api/overview` | National KPIs, active alerts, top active province, sync status |
| `GET` | `/api/provinces` | All 81 provinces with live 30-day event metrics |
| `GET` | `/api/provinces/:code` | Single province detail, nearby faults, neighborhoods, recent events |
| `GET` | `/api/fault-lines` | 9 active Turkish tectonic fault lines with polylines & stress data |
| `GET` | `/api/neighborhoods` | Filterable neighborhood directory |
| `GET` | `/api/neighborhoods/lookup?lat=&lng=` | Click-on-map geospatial lookup (nearest neighborhood, province, fault, nearby events) |
| `GET` | `/api/events` | Filterable earthquake & security event ledger |
| `POST` | `/api/events/sync` | Trigger on-demand USGS/EMSC live earthquake sync |
| `GET` | `/api/alerts` | Active & recent alerts |
| `GET/POST/DELETE` | `/api/subscriptions` | Manage user alert subscriptions |
| `GET` | `/api/analytics` | 30-day trend series, regional breakdown, magnitude histogram |

---

## Uploading to GitHub

```bash
unzip anadolu-gozlem-github.zip
cd anadolu-gozlem
git init
git add .
git commit -m "Initial commit: Anadolu Gözlem (AFAD'a İthafen)"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
