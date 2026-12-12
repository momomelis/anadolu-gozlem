import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { FaultLine, HeatmapPoint, MonitoringEvent } from "@workspace/api-client-react";
import { magColor, SEV_COLOR, SEV_LABEL, type Sev } from "@/lib/aw";

const STRESS: Record<string, string> = {
  critical: "hsl(352 74% 44%)",
  high: "hsl(14 86% 52%)",
  moderate: "hsl(40 90% 46%)",
  low: "hsl(196 50% 40%)",
};

export function OpsMap({
  faults,
  heat,
  maxIntensity,
  events,
  showFaults,
  showHeat,
  showMarkers,
  probe,
  onProbe,
  onEvent,
  center = [39.0, 35.2],
  zoom = 6,
  className,
}: {
  faults?: FaultLine[];
  heat?: HeatmapPoint[];
  maxIntensity?: number;
  events?: MonitoringEvent[];
  showFaults?: boolean;
  showHeat?: boolean;
  showMarkers?: boolean;
  probe?: { lat: number; lng: number } | null;
  onProbe?: (lat: number, lng: number) => void;
  onEvent?: (e: MonitoringEvent) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layers = useRef<{ f: L.LayerGroup; h: L.LayerGroup; m: L.LayerGroup; p: L.LayerGroup } | null>(null);
  const probeRef = useRef(onProbe);
  probeRef.current = onProbe;
  const eventRef = useRef(onEvent);
  eventRef.current = onEvent;

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { center, zoom, zoomControl: true, preferCanvas: true, attributionControl: true });
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
        maxZoom: 16,
      },
    ).addTo(m);
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 16,
        opacity: 0.85,
      },
    ).addTo(m);
    layers.current = { h: L.layerGroup().addTo(m), f: L.layerGroup().addTo(m), m: L.layerGroup().addTo(m), p: L.layerGroup().addTo(m) };
    m.on("click", (e: L.LeafletMouseEvent) => probeRef.current?.(e.latlng.lat, e.latlng.lng));
    map.current = m;
    setTimeout(() => m.invalidateSize(), 50);
    return () => {
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map.current?.setView(center, zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const g = layers.current?.f;
    if (!g) return;
    g.clearLayers();
    if (!showFaults || !faults) return;
    faults.forEach((f) => {
      const pts = f.coordinates.map((c) => [c[1], c[0]] as [number, number]);
      L.polyline(pts, { color: "hsl(205 45% 13%)", weight: 7, opacity: 0.12 }).addTo(g);
      const stressTr = SEV_LABEL[(f.stressLevel as Sev) ?? "low"] ?? f.stressLevel;
      L.polyline(pts, { color: STRESS[f.stressLevel] ?? STRESS.low, weight: 2.5, opacity: 0.95, dashArray: f.stressLevel === "low" ? "6 5" : undefined })
        .bindPopup(
          `<div style="font-family:IBM Plex Mono,monospace;font-size:10px;letter-spacing:.12em;opacity:.6">FAY HATTI · ${f.faultType.toLocaleUpperCase("tr-TR")}</div><b style="font-size:13px">${f.name}</b><div style="opacity:.7">${f.turkishName}</div><div style="margin-top:6px;font-family:IBM Plex Mono,monospace;font-size:11px">${f.lengthKm} km · ${f.slipRateMmYr} mm/yıl · Mmaks ${f.maxHistoricalMagnitude}<br/>GERİLİM: ${stressTr.toLocaleUpperCase("tr-TR")} · ${f.recentQuakeCount} son kayıt</div>`,
        )
        .addTo(g);
    });
  }, [faults, showFaults]);

  useEffect(() => {
    const g = layers.current?.h;
    if (!g) return;
    g.clearLayers();
    if (!showHeat || !heat) return;
    const max = maxIntensity || Math.max(1, ...heat.map((p) => p.intensity));
    const renderer = L.canvas({ padding: 0.5 });
    heat.forEach((p) => {
      const t = Math.min(1, p.intensity / max);
      const col = p.category === "attack" ? "hsl(352 74% 48%)" : p.category === "fault" ? "hsl(40 90% 50%)" : "hsl(14 86% 54%)";
      [3, 2, 1].forEach((k) => {
        L.circle([p.lat, p.lng], {
          renderer,
          radius: (12000 + 38000 * t) * k * 0.6,
          stroke: false,
          fillColor: col,
          fillOpacity: (0.08 + 0.14 * t) / k,
          interactive: false,
        }).addTo(g);
      });
    });
  }, [heat, showHeat, maxIntensity]);

  useEffect(() => {
    const g = layers.current?.m;
    if (!g) return;
    g.clearLayers();
    if (!showMarkers || !events) return;
    events.forEach((e) => {
      const isQ = e.category === "earthquake";
      const size = isQ ? Math.max(10, Math.min(28, (e.magnitude ?? 3) * 4)) : 12;
      const html = isQ
        ? `<div class="aw-quake" style="width:${size}px;height:${size}px;background:${magColor(e.magnitude)}"></div>`
        : `<div class="aw-attack" style="width:${size}px;height:${size}px;background:${SEV_COLOR[e.severity]}"></div>`;
      const mk = L.marker([e.latitude, e.longitude], {
        icon: L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] }),
      });
      mk.bindTooltip(`${isQ && e.magnitude != null ? "M" + e.magnitude.toFixed(1) + " · " : ""}${e.title}`, { direction: "top", offset: [0, -size / 2] });
      mk.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        eventRef.current?.(e);
      });
      mk.addTo(g);
    });
  }, [events, showMarkers]);

  useEffect(() => {
    const g = layers.current?.p;
    if (!g) return;
    g.clearLayers();
    if (!probe) return;
    L.circle([probe.lat, probe.lng], { radius: 25000, color: "hsl(205 45% 13%)", weight: 1, dashArray: "4 4", fillOpacity: 0.04, interactive: false }).addTo(g);
    L.marker([probe.lat, probe.lng], {
      interactive: false,
      icon: L.divIcon({
        className: "",
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        html: `<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="5" fill="none" stroke="hsl(205 45% 13%)" stroke-width="2"/><path d="M13 0v8M13 18v8M0 13h8M18 13h8" stroke="hsl(205 45% 13%)" stroke-width="1.5"/></svg>`,
      }),
    }).addTo(g);
  }, [probe]);

  return <div ref={el} className={className} data-testid="map-ops" />;
}
