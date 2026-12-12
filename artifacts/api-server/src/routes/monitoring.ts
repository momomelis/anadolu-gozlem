import { Router, type IRouter } from "express";
import { db, monitoringEventsTable, alertsTable, alertSubscriptionsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  CreateEventBody,
  CreateAlertSubscriptionBody,
  DeleteAlertSubscriptionParams,
  GetAnalyticsOverviewQueryParams,
  GetEventParams,
  GetProvinceParams,
  GetSeismicHeatmapQueryParams,
  ListActiveAlertsQueryParams,
  ListEventsQueryParams,
  ListProvincesQueryParams,
  SearchNeighborhoodsQueryParams,
} from "@workspace/api-zod";
import {
  TURKEY_PROVINCES,
  PROVINCE_BY_CODE,
  computeOverallRisk,
  findNearestProvince,
  haversineKm,
} from "../data/provinces";
import {
  TURKEY_FAULT_LINES,
  distanceToFaultLineKm,
  findNearestFaultLine,
} from "../data/faultLines";
import { TURKEY_NEIGHBORHOODS, findNeighborhoodsNear } from "../data/neighborhoods";
import {
  ensureSeedData,
  getLastSyncedAt,
  syncLiveEarthquakesFromFeeds,
} from "../services/liveEarthquakes";

const router: IRouter = Router();

function serializeEvent(row: typeof monitoringEventsTable.$inferSelect) {
  return {
    id: row.id,
    externalId: row.externalId,
    category: row.category as "earthquake" | "attack",
    subType: row.subType,
    title: row.title,
    description: row.description,
    provinceCode: row.provinceCode,
    provinceName: row.provinceName,
    region: row.region,
    district: row.district,
    neighborhood: row.neighborhood,
    latitude: row.latitude,
    longitude: row.longitude,
    magnitude: row.magnitude,
    depthKm: row.depthKm,
    severity: row.severity as "critical" | "high" | "moderate" | "low",
    fatalities: row.fatalities,
    actors: row.actors,
    source: row.source,
    verified: row.verified,
    faultLineId: row.faultLineId,
    occurredAt: row.occurredAt.toISOString(),
  };
}

function serializeAlert(row: typeof alertsTable.$inferSelect) {
  return {
    id: row.id,
    eventId: row.eventId,
    category: row.category as "earthquake" | "attack" | "fault_advisory",
    severity: row.severity as "critical" | "high" | "moderate" | "low",
    title: row.title,
    message: row.message,
    provinceCode: row.provinceCode,
    provinceName: row.provinceName,
    district: row.district,
    latitude: row.latitude,
    longitude: row.longitude,
    magnitude: row.magnitude,
    issuedAt: row.issuedAt.toISOString(),
    active: row.active,
  };
}

function serializeSubscription(row: typeof alertSubscriptionsTable.$inferSelect) {
  return {
    id: row.id,
    label: row.label,
    contact: row.contact,
    provinceCode: row.provinceCode,
    provinceName: row.provinceName,
    district: row.district,
    neighborhood: row.neighborhood,
    minMagnitude: row.minMagnitude,
    includeAttacks: row.includeAttacks,
    includeEarthquakes: row.includeEarthquakes,
    createdAt: row.createdAt.toISOString(),
  };
}

async function buildProvinceSummaries() {
  const [events, alerts] = await Promise.all([
    db.select().from(monitoringEventsTable),
    db.select().from(alertsTable).where(eq(alertsTable.active, true)),
  ]);

  const cutoff30d = Date.now() - 30 * 24 * 3600 * 1000;
  const recentEvents = events.filter((e) => e.occurredAt.getTime() >= cutoff30d);

  return TURKEY_PROVINCES.map((p) => {
    const pEvents = recentEvents.filter((e) => e.provinceCode === p.plateCode);
    const quakes = pEvents.filter((e) => e.category === "earthquake");
    const attacks = pEvents.filter((e) => e.category === "attack");
    const mags = quakes
      .map((q) => q.magnitude)
      .filter((m): m is number => typeof m === "number");
    const maxMag = mags.length > 0 ? Math.max(...mags) : null;
    const pAlerts = alerts.filter((a) => a.provinceCode === p.plateCode);

    return {
      plateCode: p.plateCode,
      name: p.name,
      region: p.region,
      latitude: p.latitude,
      longitude: p.longitude,
      population: p.population,
      seismicZone: p.seismicZone,
      securityRisk: p.securityRisk,
      overallRisk: computeOverallRisk(
        p.seismicZone,
        p.securityRisk,
        quakes.length,
        attacks.length,
        maxMag,
      ),
      nearestFault: p.nearestFault,
      earthquakeCount30d: quakes.length,
      attackCount30d: attacks.length,
      maxMagnitude30d: maxMag,
      activeAlertCount: pAlerts.length,
    };
  });
}

function buildRegionalBreakdown(
  provinces: Awaited<ReturnType<typeof buildProvinceSummaries>>,
) {
  const regionNames = [
    "Marmara",
    "Ege",
    "Akdeniz",
    "İç Anadolu",
    "Karadeniz",
    "Doğu Anadolu",
    "Güneydoğu Anadolu",
  ];
  return regionNames.map((region) => {
    const group = provinces.filter((p) => p.region === region);
    const mags = group
      .map((p) => p.maxMagnitude30d)
      .filter((m): m is number => typeof m === "number");
    return {
      region,
      provinceCount: group.length,
      earthquakeCount: group.reduce((s, p) => s + p.earthquakeCount30d, 0),
      attackCount: group.reduce((s, p) => s + p.attackCount30d, 0),
      highRiskProvinces: group.filter(
        (p) => p.overallRisk === "critical" || p.overallRisk === "high",
      ).length,
      maxMagnitude: mags.length > 0 ? Math.max(...mags) : null,
    };
  });
}

// Ensure seed data before serving routes
router.use(async (_req, _res, next) => {
  try {
    await ensureSeedData();
    next();
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/summary
router.get("/dashboard/summary", async (_req, res) => {
  const [events, alerts, provinces] = await Promise.all([
    db.select().from(monitoringEventsTable).orderBy(desc(monitoringEventsTable.occurredAt)),
    db.select().from(alertsTable).where(eq(alertsTable.active, true)),
    buildProvinceSummaries(),
  ]);

  const now = Date.now();
  const cutoff24h = now - 24 * 3600 * 1000;
  const cutoff30d = now - 30 * 24 * 3600 * 1000;

  const quakes24h = events.filter(
    (e) => e.category === "earthquake" && e.occurredAt.getTime() >= cutoff24h,
  ).length;
  const quakes30d = events.filter(
    (e) => e.category === "earthquake" && e.occurredAt.getTime() >= cutoff30d,
  );
  const attacks30d = events.filter(
    (e) => e.category === "attack" && e.occurredAt.getTime() >= cutoff30d,
  ).length;

  const mags = quakes30d
    .map((q) => q.magnitude)
    .filter((m): m is number => typeof m === "number");
  const highestMag = mags.length > 0 ? Math.max(...mags) : 0;

  const sortedByActivity = [...provinces].sort(
    (a, b) =>
      b.earthquakeCount30d + b.attackCount30d - (a.earthquakeCount30d + a.attackCount30d),
  );

  res.json({
    earthquakes24h: quakes24h,
    earthquakes30d: quakes30d.length,
    attacks30d,
    activeAlertsCount: alerts.length,
    criticalAlertsCount: alerts.filter((a) => a.severity === "critical").length,
    highestMagnitude30d: highestMag,
    mostActiveProvince: sortedByActivity[0]?.name ?? "İstanbul",
    totalProvincesMonitored: TURKEY_PROVINCES.length,
    lastSyncedAt: getLastSyncedAt(),
    latestEvents: events.slice(0, 12).map(serializeEvent),
    regionalBreakdown: buildRegionalBreakdown(provinces),
  });
});

// GET /api/analytics/overview
router.get("/analytics/overview", async (req, res) => {
  const parsed = GetAnalyticsOverviewQueryParams.safeParse(req.query);
  const days = parsed.success && parsed.data.days ? parsed.data.days : 30;

  const [events, provinces] = await Promise.all([
    db.select().from(monitoringEventsTable).orderBy(desc(monitoringEventsTable.occurredAt)),
    buildProvinceSummaries(),
  ]);

  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const filtered = events.filter((e) => e.occurredAt.getTime() >= cutoff);

  // Daily trends
  const dailyMap = new Map<
    string,
    { earthquakes: number; attacks: number; maxMagnitude: number }
  >();
  for (let i = Math.min(days, 30) - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 3600 * 1000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, { earthquakes: 0, attacks: 0, maxMagnitude: 0 });
  }
  for (const e of filtered) {
    const key = e.occurredAt.toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (!bucket) continue;
    if (e.category === "earthquake") {
      bucket.earthquakes += 1;
      if (typeof e.magnitude === "number" && e.magnitude > bucket.maxMagnitude) {
        bucket.maxMagnitude = e.magnitude;
      }
    } else {
      bucket.attacks += 1;
    }
  }
  const dailyTrends = Array.from(dailyMap.entries()).map(([date, vals]) => ({
    date,
    ...vals,
  }));

  // Attack sub-types
  const attackSubTypeMap = new Map<string, number>();
  for (const e of filtered.filter((ev) => ev.category === "attack")) {
    attackSubTypeMap.set(e.subType, (attackSubTypeMap.get(e.subType) ?? 0) + 1);
  }
  const attackSubTypes = Array.from(attackSubTypeMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Magnitude distribution
  const magBuckets: Record<string, number> = {
    "< 3.0": 0,
    "3.0 - 3.9": 0,
    "4.0 - 4.9": 0,
    "5.0+": 0,
  };
  for (const e of filtered.filter((ev) => ev.category === "earthquake")) {
    const m = e.magnitude ?? 0;
    if (m >= 5.0) magBuckets["5.0+"] += 1;
    else if (m >= 4.0) magBuckets["4.0 - 4.9"] += 1;
    else if (m >= 3.0) magBuckets["3.0 - 3.9"] += 1;
    else magBuckets["< 3.0"] += 1;
  }
  const magnitudeDistribution = Object.entries(magBuckets).map(([name, count]) => ({
    name,
    count,
  }));

  const topProvinces = [...provinces]
    .sort(
      (a, b) =>
        b.earthquakeCount30d + b.attackCount30d - (a.earthquakeCount30d + a.attackCount30d),
    )
    .slice(0, 10);

  res.json({
    dailyTrends,
    attackSubTypes,
    magnitudeDistribution,
    regionalBreakdown: buildRegionalBreakdown(provinces),
    topProvinces,
  });
});

// GET /api/events
router.get("/events", async (req, res) => {
  const parsed = ListEventsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  let rows = await db
    .select()
    .from(monitoringEventsTable)
    .orderBy(desc(monitoringEventsTable.occurredAt));

  if (q.category && q.category !== "all") {
    rows = rows.filter((r) => r.category === q.category);
  }
  if (q.subType) {
    const st = q.subType.toLowerCase();
    rows = rows.filter((r) => r.subType.toLowerCase().includes(st));
  }
  if (q.provinceCode) {
    rows = rows.filter((r) => r.provinceCode === q.provinceCode);
  }
  if (q.region) {
    const rg = q.region.toLowerCase();
    rows = rows.filter((r) => r.region.toLowerCase() === rg);
  }
  if (q.severity) {
    rows = rows.filter((r) => r.severity === q.severity);
  }
  if (typeof q.minMagnitude === "number") {
    rows = rows.filter(
      (r) => r.category === "earthquake" && (r.magnitude ?? 0) >= q.minMagnitude!,
    );
  }
  if (q.days) {
    const cutoff = Date.now() - q.days * 24 * 3600 * 1000;
    rows = rows.filter((r) => r.occurredAt.getTime() >= cutoff);
  }
  if (q.search) {
    const term = q.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.provinceName.toLowerCase().includes(term) ||
        (r.district && r.district.toLowerCase().includes(term)) ||
        (r.neighborhood && r.neighborhood.toLowerCase().includes(term)) ||
        r.subType.toLowerCase().includes(term),
    );
  }

  const total = rows.length;
  const limited = q.limit ? rows.slice(0, q.limit) : rows.slice(0, 150);

  res.json({
    events: limited.map(serializeEvent),
    total,
    lastSyncedAt: getLastSyncedAt(),
  });
});

// POST /api/events/sync-live
router.post("/events/sync-live", async (req, res) => {
  req.log.info("Triggering live USGS/EMSC earthquake sync for Turkey");
  const summary = await syncLiveEarthquakesFromFeeds();
  res.json(summary);
});

// POST /api/events
router.post("/events", async (req, res) => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid event payload" });
    return;
  }

  const input = parsed.data;
  const prov = PROVINCE_BY_CODE.get(input.provinceCode);
  if (!prov) {
    res.status(400).json({ error: "Invalid Turkish province plate code (must be 1-81)" });
    return;
  }

  const lat = input.latitude ?? prov.latitude;
  const lng = input.longitude ?? prov.longitude;
  const { fault } = findNearestFaultLine(lat, lng);

  const [created] = await db
    .insert(monitoringEventsTable)
    .values({
      externalId: `report-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: input.category,
      subType: input.subType,
      title: input.title,
      description: input.description,
      provinceCode: prov.plateCode,
      provinceName: prov.name,
      region: prov.region,
      district: input.district ?? `${prov.name} Merkez`,
      neighborhood: input.neighborhood ?? null,
      latitude: lat,
      longitude: lng,
      magnitude: input.category === "earthquake" ? (input.magnitude ?? 3.5) : null,
      depthKm: input.category === "earthquake" ? (input.depthKm ?? 10.0) : null,
      severity: input.severity,
      fatalities: input.fatalities ?? 0,
      actors: input.actors ?? null,
      source: input.source ?? "Saha / Vatandaş Bildirimi",
      verified: false,
      faultLineId: input.category === "earthquake" ? fault.id : null,
      occurredAt: new Date(),
    })
    .returning();

  // Auto-issue an active alert for high/critical reported events
  if (input.severity === "critical" || input.severity === "high") {
    const sevTr = input.severity === "critical" ? "KRİTİK" : "YÜKSEK";
    await db.insert(alertsTable).values({
      eventId: created.id,
      category: input.category,
      severity: input.severity,
      title: `${sevTr} BİLDİRİM: ${input.title}`,
      message: `${input.description} Bildirim konumu: ${prov.name}${input.district ? ` (${input.district})` : ""}.`,
      provinceCode: prov.plateCode,
      provinceName: prov.name,
      district: created.district,
      latitude: lat,
      longitude: lng,
      magnitude: created.magnitude,
      issuedAt: new Date(),
      active: true,
    });
  }

  res.status(201).json(serializeEvent(created));
});

// GET /api/events/:id
router.get("/events/:id", async (req, res) => {
  const parsed = GetEventParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid event ID" });
    return;
  }

  const [row] = await db
    .select()
    .from(monitoringEventsTable)
    .where(eq(monitoringEventsTable.id, parsed.data.id));

  if (!row) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(serializeEvent(row));
});

// GET /api/provinces
router.get("/provinces", async (req, res) => {
  const parsed = ListProvincesQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  let summaries = await buildProvinceSummaries();

  if (q.region) {
    const rg = q.region.toLowerCase();
    summaries = summaries.filter((p) => p.region.toLowerCase() === rg);
  }
  if (q.seismicZone) {
    summaries = summaries.filter((p) => p.seismicZone === q.seismicZone);
  }
  if (q.riskLevel) {
    summaries = summaries.filter((p) => p.overallRisk === q.riskLevel);
  }
  if (q.search) {
    const term = q.search.toLowerCase();
    summaries = summaries.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.region.toLowerCase().includes(term) ||
        p.nearestFault.toLowerCase().includes(term) ||
        String(p.plateCode) === term,
    );
  }

  res.json(summaries);
});

// GET /api/provinces/:plateCode
router.get("/provinces/:plateCode", async (req, res) => {
  const parsed = GetProvinceParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid plate code" });
    return;
  }

  const summaries = await buildProvinceSummaries();
  const province = summaries.find((p) => p.plateCode === parsed.data.plateCode);
  if (!province) {
    res.status(404).json({ error: "Province not found" });
    return;
  }

  const [allEvents, activeAlerts] = await Promise.all([
    db
      .select()
      .from(monitoringEventsTable)
      .orderBy(desc(monitoringEventsTable.occurredAt)),
    db.select().from(alertsTable).where(eq(alertsTable.provinceCode, province.plateCode)),
  ]);

  const recentEvents = allEvents
    .filter(
      (e) =>
        e.provinceCode === province.plateCode ||
        haversineKm(province.latitude, province.longitude, e.latitude, e.longitude) <= 85,
    )
    .slice(0, 25);

  const neighborhoods = TURKEY_NEIGHBORHOODS.filter(
    (n) => n.provinceCode === province.plateCode,
  ).map((n) => ({
    ...n,
    recentEventCount: allEvents.filter(
      (e) => haversineKm(n.latitude, n.longitude, e.latitude, e.longitude) <= 45,
    ).length,
  }));

  const nearbyFaultLines = TURKEY_FAULT_LINES.filter(
    (f) =>
      f.affectedProvinces.includes(province.name) ||
      distanceToFaultLineKm(province.latitude, province.longitude, f) <= 130,
  ).map((f) => ({
    ...f,
    recentQuakeCount: allEvents.filter(
      (e) => e.category === "earthquake" && e.faultLineId === f.id,
    ).length,
  }));

  res.json({
    province,
    neighborhoods,
    recentEvents: recentEvents.map(serializeEvent),
    activeAlerts: activeAlerts.map(serializeAlert),
    nearbyFaultLines,
  });
});

// GET /api/neighborhoods/search
router.get("/neighborhoods/search", async (req, res) => {
  const parsed = SearchNeighborhoodsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : undefined;
  const radiusKm = q?.radiusKm ?? 75;

  const [allEvents, summaries] = await Promise.all([
    db
      .select()
      .from(monitoringEventsTable)
      .orderBy(desc(monitoringEventsTable.occurredAt)),
    buildProvinceSummaries(),
  ]);

  let matched = TURKEY_NEIGHBORHOODS;
  let queryLat: number | null = typeof q?.lat === "number" ? q.lat : null;
  let queryLng: number | null = typeof q?.lng === "number" ? q.lng : null;

  if (queryLat !== null && queryLng !== null) {
    matched = findNeighborhoodsNear(queryLat, queryLng, Math.max(radiusKm, 120));
    if (matched.length === 0) {
      const nearestProv = findNearestProvince(queryLat, queryLng);
      matched = TURKEY_NEIGHBORHOODS.filter(
        (n) => n.provinceCode === nearestProv.plateCode,
      );
    }
  } else {
    if (q?.plateCode) {
      matched = matched.filter((n) => n.provinceCode === q.plateCode);
    }
    if (q?.q && q.q.trim().length > 0) {
      const term = q.q.trim().toLowerCase();
      matched = matched.filter(
        (n) =>
          n.name.toLowerCase().includes(term) ||
          n.district.toLowerCase().includes(term) ||
          n.provinceName.toLowerCase().includes(term) ||
          n.region.toLowerCase().includes(term),
      );
    }
    matched = matched.slice(0, 24);
    if (matched.length > 0) {
      queryLat = matched[0].latitude;
      queryLng = matched[0].longitude;
    }
  }

  const refLat = queryLat ?? 39.0;
  const refLng = queryLng ?? 35.2;

  const nearestProvMeta = findNearestProvince(refLat, refLng);
  const nearestProvince =
    summaries.find((p) => p.plateCode === nearestProvMeta.plateCode) ?? null;

  const { fault, distanceKm } = findNearestFaultLine(refLat, refLng);
  const faultWithCount = {
    ...fault,
    recentQuakeCount: allEvents.filter(
      (e) => e.category === "earthquake" && e.faultLineId === fault.id,
    ).length,
  };

  const nearbyEvents = allEvents
    .filter((e) => haversineKm(refLat, refLng, e.latitude, e.longitude) <= radiusKm)
    .slice(0, 25)
    .map(serializeEvent);

  const neighborhoodsWithCounts = matched.map((n) => ({
    ...n,
    recentEventCount: allEvents.filter(
      (e) => haversineKm(n.latitude, n.longitude, e.latitude, e.longitude) <= 45,
    ).length,
  }));

  res.json({
    neighborhoods: neighborhoodsWithCounts,
    nearestProvince,
    nearbyEvents,
    nearestFaultLine: faultWithCount,
    distanceToFaultKm: distanceKm,
    queryLat,
    queryLng,
  });
});

// GET /api/fault-lines
router.get("/fault-lines", async (_req, res) => {
  const quakes = await db
    .select()
    .from(monitoringEventsTable)
    .where(eq(monitoringEventsTable.category, "earthquake"));

  const result = TURKEY_FAULT_LINES.map((f) => ({
    ...f,
    recentQuakeCount: quakes.filter((q) => q.faultLineId === f.id).length,
  }));

  res.json(result);
});

// GET /api/heatmap
router.get("/heatmap", async (req, res) => {
  const parsed = GetSeismicHeatmapQueryParams.safeParse(req.query);
  const mode = parsed.success && parsed.data.mode ? parsed.data.mode : "combined";
  const days = parsed.success && parsed.data.days ? parsed.data.days : 30;

  const events = await db.select().from(monitoringEventsTable);
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const recent = events.filter((e) => e.occurredAt.getTime() >= cutoff);

  const points: Array<{
    lat: number;
    lng: number;
    intensity: number;
    category: "earthquake" | "attack" | "fault";
    label: string;
  }> = [];

  if (mode === "seismic" || mode === "combined") {
    // Baseline tectonic fault stress points along Turkey's major faults
    for (const fault of TURKEY_FAULT_LINES) {
      const baseIntensity =
        fault.stressLevel === "critical"
          ? 0.72
          : fault.stressLevel === "high"
            ? 0.55
            : 0.35;
      for (const [lng, lat] of fault.coordinates) {
        points.push({
          lat,
          lng,
          intensity: baseIntensity,
          category: "fault",
          label: `${fault.name} (${fault.stressLevel} stress)`,
        });
      }
    }

    for (const ev of recent.filter((e) => e.category === "earthquake")) {
      const mag = ev.magnitude ?? 3.0;
      const intensity = Math.min(1.0, Math.max(0.25, (mag - 1.5) / 4.5));
      points.push({
        lat: ev.latitude,
        lng: ev.longitude,
        intensity: Number(intensity.toFixed(2)),
        category: "earthquake",
        label: `M ${mag.toFixed(1)} — ${ev.provinceName}`,
      });
    }
  }

  if (mode === "attacks" || mode === "combined") {
    for (const ev of recent.filter((e) => e.category === "attack")) {
      const intensity =
        ev.severity === "critical"
          ? 0.95
          : ev.severity === "high"
            ? 0.75
            : ev.severity === "moderate"
              ? 0.55
              : 0.35;
      points.push({
        lat: ev.latitude,
        lng: ev.longitude,
        intensity,
        category: "attack",
        label: `${ev.subType} — ${ev.provinceName}`,
      });
    }
  }

  res.json({
    points,
    maxIntensity: 1.0,
    generatedAt: new Date().toISOString(),
  });
});

// GET /api/alerts
router.get("/alerts", async (req, res) => {
  const parsed = ListActiveAlertsQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data : {};

  let rows = await db
    .select()
    .from(alertsTable)
    .orderBy(desc(alertsTable.issuedAt));

  if (q.severity) {
    rows = rows.filter((r) => r.severity === q.severity);
  }
  if (q.plateCode) {
    rows = rows.filter((r) => r.provinceCode === q.plateCode);
  }

  res.json(rows.slice(0, 50).map(serializeAlert));
});

// GET /api/alerts/subscriptions
router.get("/alerts/subscriptions", async (_req, res) => {
  const rows = await db
    .select()
    .from(alertSubscriptionsTable)
    .orderBy(desc(alertSubscriptionsTable.createdAt));

  res.json(rows.map(serializeSubscription));
});

// POST /api/alerts/subscriptions
router.post("/alerts/subscriptions", async (req, res) => {
  const parsed = CreateAlertSubscriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? "Invalid subscription payload" });
    return;
  }

  const input = parsed.data;
  const prov = PROVINCE_BY_CODE.get(input.provinceCode);
  if (!prov) {
    res.status(400).json({ error: "Invalid Turkish province plate code (1-81)" });
    return;
  }

  const [created] = await db
    .insert(alertSubscriptionsTable)
    .values({
      label: input.label,
      contact: input.contact,
      provinceCode: prov.plateCode,
      provinceName: prov.name,
      district: input.district ?? null,
      neighborhood: input.neighborhood ?? null,
      minMagnitude: input.minMagnitude,
      includeAttacks: input.includeAttacks,
      includeEarthquakes: input.includeEarthquakes,
    })
    .returning();

  res.status(201).json(serializeSubscription(created));
});

// DELETE /api/alerts/subscriptions/:id
router.delete("/alerts/subscriptions/:id", async (req, res) => {
  const parsed = DeleteAlertSubscriptionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid subscription ID" });
    return;
  }

  const deleted = await db
    .delete(alertSubscriptionsTable)
    .where(eq(alertSubscriptionsTable.id, parsed.data.id))
    .returning();

  if (deleted.length === 0) {
    res.status(404).json({ error: "Subscription not found" });
    return;
  }

  res.json({ deleted: true, id: parsed.data.id });
});

export default router;
