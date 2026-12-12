import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetDashboardSummary,
  useListFaultLines,
  useGetSeismicHeatmap,
  getGetSeismicHeatmapQueryKey,
  useListEvents,
  useListActiveAlerts,
  useSearchNeighborhoods,
  getSearchNeighborhoodsQueryKey,
  useSyncLiveEarthquakes,
  getGetDashboardSummaryQueryKey,
  getListEventsQueryKey,
  getListActiveAlertsQueryKey,
  type GetSeismicHeatmapMode,
} from "@workspace/api-client-react";
import { Crosshair, RefreshCw, Siren, Layers, MapPin, X, Info, ArrowRight } from "lucide-react";
import { OpsMap } from "@/components/ops-map";
import { EventRow } from "@/components/event-row";
import { EventDetail } from "@/components/event-detail";
import { ErrorState, Metric, SevTag, Sk, SkRows, EmptyState } from "@/components/bits";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ago, fmtNum, SEV_LABEL, type Sev } from "@/lib/aw";

const HEAT_LABELS: Record<GetSeismicHeatmapMode, string> = {
  seismic: "SİSMİK",
  attacks: "SALDIRI",
  combined: "BİRLEŞİK",
};

export default function Home() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showFaults, setShowFaults] = useState(true);
  const [showHeat, setShowHeat] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [mode, setMode] = useState<GetSeismicHeatmapMode>("combined");
  const [probe, setProbe] = useState<{ lat: number; lng: number } | null>(null);
  const [eventId, setEventId] = useState<number | null>(null);

  const summary = useGetDashboardSummary();
  const faults = useListFaultLines();
  const heatParams = { mode, days: 30 };
  const heat = useGetSeismicHeatmap(heatParams, { query: { queryKey: getGetSeismicHeatmapQueryKey(heatParams) } });
  const events = useListEvents({ days: 30, limit: 200 });
  const alerts = useListActiveAlerts();
  const probeParams = probe ? { lat: probe.lat, lng: probe.lng, radiusKm: 25 } : {};
  const local = useSearchNeighborhoods(probeParams, {
    query: { enabled: !!probe, queryKey: getSearchNeighborhoodsQueryKey(probeParams) },
  });
  const sync = useSyncLiveEarthquakes();

  const doSync = () =>
    sync.mutate(undefined, {
      onSuccess: (r) => {
        [getGetDashboardSummaryQueryKey(), getListEventsQueryKey(), getGetSeismicHeatmapQueryKey(), getListActiveAlertsQueryKey()].forEach((k) =>
          qc.invalidateQueries({ queryKey: k }),
        );
        toast({ title: `${r.syncedCount} yeni ölçüm eşitlendi`, description: `Kayıtlı ${r.totalEarthquakes} deprem · ${r.source}` });
      },
      onError: () => toast({ title: "Canlı eşitleme başarısız", description: "Sismik veri akışına ulaşılamadı. Kısa süre sonra tekrar deneyin.", variant: "destructive" }),
    });

  const s = summary.data;
  const topAlert = alerts.data?.slice().sort((a, b) => ["critical", "high", "moderate", "low"].indexOf(a.severity) - ["critical", "high", "moderate", "low"].indexOf(b.severity))[0];

  const chip = (on: boolean, set: (v: boolean) => void, label: string, id: string) => (
    <button
      data-testid={`toggle-layer-${id}`}
      onClick={() => set(!on)}
      className={cn(
        "px-2.5 h-7 text-[11px] font-mono-data uppercase tracking-wider rounded-sm border transition-all",
        on ? "bg-sidebar text-sidebar-accent-foreground border-sidebar" : "bg-card/90 text-muted-foreground border-border hover:border-foreground",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col min-h-[calc(100dvh-30px)]">
      {topAlert && (
        <Link
          href="/alerts"
          data-testid="banner-alert"
          className={cn(
            "flex items-center gap-3 px-4 h-9 text-[12px] overflow-hidden",
            topAlert.severity === "critical" ? "bg-destructive text-destructive-foreground" : "bg-accent text-accent-foreground",
          )}
        >
          <span className="relative h-2 w-2 shrink-0">
            <span className="absolute inset-0 rounded-full bg-current pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-current" />
          </span>
          <Siren className="h-4 w-4 shrink-0" />
          <span className="font-mono-data uppercase tracking-widest text-[10px] shrink-0">
            {(SEV_LABEL[topAlert.severity as Sev] ?? topAlert.severity).toLocaleUpperCase("tr-TR")} UYARI
          </span>
          <span className="font-semibold truncate">{topAlert.title}</span>
          <span className="truncate opacity-85 hidden sm:inline">— {topAlert.message}</span>
          <span className="ml-auto font-mono-data text-[10px] shrink-0">
            {ago(topAlert.issuedAt)} · {alerts.data?.length} AKTİF
          </span>
        </Link>
      )}

      <div className="grid grid-cols-2 md:grid-cols-6 bg-card border-b border-card-border">
        {summary.isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="px-3.5 py-3 space-y-2"><Sk className="h-2.5 w-20" /><Sk className="h-6 w-14" /></div>
          ))
        ) : s ? (
          <>
            <Metric testId="metric-eq24" label="Deprem · 24s" value={s.earthquakes24h} sub={`30 günde ${fmtNum(s.earthquakes30d)}`} />
            <Metric testId="metric-maxmag" label="En Yüksek · 30g" value={`M${s.highestMagnitude30d.toFixed(1)}`} tone="accent" />
            <Metric testId="metric-attacks" label="Güvenlik · 30g" value={s.attacks30d} sub="ACLED kodlu" />
            <Metric testId="metric-alerts" label="Aktif Uyarı" value={s.activeAlertsCount} sub={`${s.criticalAlertsCount} kritik`} tone={s.criticalAlertsCount ? "danger" : undefined} />
            <Metric testId="metric-hot" label="En Hareketli İl" value={<span className="text-lg">{s.mostActiveProvince}</span>} />
            <div className="px-3.5 py-3 flex flex-col justify-between gap-1.5">
              <div className="font-mono-data text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Eşitleme {ago(s.lastSyncedAt)}</div>
              <button
                data-testid="button-sync"
                onClick={doSync}
                disabled={sync.isPending}
                className="inline-flex items-center justify-center gap-2 h-8 px-3 bg-primary text-primary-foreground text-[12px] font-semibold rounded-sm hover:bg-accent transition-colors disabled:opacity-70"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", sync.isPending && "animate-spin")} />
                {sync.isPending ? "Eşitleniyor…" : "Canlı veriyi çek"}
              </button>
            </div>
          </>
        ) : (
          <div className="col-span-full p-3"><ErrorState what="ulusal özet" onRetry={() => summary.refetch()} /></div>
        )}
      </div>

      <div className="flex-1 grid lg:grid-cols-[1fr_380px] min-h-0">
        <div className="relative min-h-[460px] lg:min-h-0">
          <OpsMap
            className="absolute inset-0"
            faults={faults.data}
            heat={heat.data?.points}
            maxIntensity={heat.data?.maxIntensity}
            events={events.data?.events}
            showFaults={showFaults}
            showHeat={showHeat}
            showMarkers={showMarkers}
            probe={probe}
            onProbe={(lat, lng) => setProbe({ lat, lng })}
            onEvent={(e) => setEventId(e.id)}
          />
          <div className="absolute top-3 left-14 z-[500] flex flex-wrap gap-1.5 items-center">
            <span className="h-7 px-2 grid place-items-center bg-card/90 border border-border rounded-sm"><Layers className="h-3.5 w-3.5" /></span>
            {chip(showFaults, setShowFaults, "Faylar", "faults")}
            {chip(showHeat, setShowHeat, "Isı Haritası", "heat")}
            {chip(showMarkers, setShowMarkers, "Olaylar", "markers")}
            {showHeat && (
              <div className="flex rounded-sm overflow-hidden border border-border bg-card/90">
                {(["seismic", "attacks", "combined"] as const).map((m) => (
                  <button
                    key={m}
                    data-testid={`button-heat-${m}`}
                    onClick={() => setMode(m)}
                    className={cn("px-2 h-7 text-[10px] font-mono-data uppercase tracking-wider transition-colors", mode === m ? "bg-accent text-accent-foreground" : "hover:bg-secondary")}
                  >
                    {HEAT_LABELS[m]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="absolute bottom-3 left-3 z-[500] bg-card/95 border border-border rounded-sm p-2.5 text-[10px] font-mono-data space-y-1 shadow-sm">
            <div className="uppercase tracking-widest text-muted-foreground">Gösterim</div>
            <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[hsl(352_74%_44%)]" />M6+ <span className="h-2.5 w-2.5 rounded-full bg-[hsl(14_86%_52%)] ml-1" />M5 <span className="h-2.5 w-2.5 rounded-full bg-[hsl(40_90%_46%)] ml-1" />M4 <span className="h-2.5 w-2.5 rounded-full bg-[hsl(196_64%_34%)] ml-1" />&lt;4</div>
            <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rotate-45 bg-[hsl(14_86%_52%)]" />Güvenlik olayı</div>
            <div className="flex items-center gap-2"><span className="h-[3px] w-5 bg-[hsl(352_74%_44%)]" />Fay · kritik gerilim</div>
          </div>
          {!probe && (
            <div className="absolute bottom-3 right-3 z-[500] bg-sidebar text-sidebar-foreground text-[11px] px-3 py-2 rounded-sm flex items-center gap-2 pointer-events-none">
              <Crosshair className="h-3.5 w-3.5 text-sidebar-primary" /> Mahallenizi incelemek için haritada herhangi bir noktaya tıklayın
            </div>
          )}
        </div>

        <aside className="border-l border-card-border bg-card flex flex-col min-h-0 lg:h-[calc(100dvh-140px)] overflow-y-auto">
          {probe && (
            <div className="border-b border-card-border bg-secondary/50 rise" data-testid="panel-probe">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <div>
                  <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-accent">Yerel Bölge Sorgusu</div>
                  <div className="font-mono-data text-[12px]">{probe.lat.toFixed(3)}K · {probe.lng.toFixed(3)}D</div>
                </div>
                <button data-testid="button-clear-probe" onClick={() => setProbe(null)} className="p-1 hover:text-accent" aria-label="Sorguyu kapat"><X className="h-4 w-4" /></button>
              </div>
              <div className="px-3.5 pb-3">
                {local.isLoading && <SkRows n={3} />}
                {local.isError && <ErrorState what="yerel bölge verisi" onRetry={() => local.refetch()} />}
                {local.data && (
                  <div className="space-y-2.5">
                    {local.data.nearestProvince && (
                      <Link href={`/cities/${local.data.nearestProvince.plateCode}`} data-testid="link-probe-province" className="flex items-center justify-between p-2 bg-card border border-border rounded-sm hover:border-accent transition-colors">
                        <div>
                          <div className="font-semibold text-[13px]">{local.data.nearestProvince.name}</div>
                          <div className="text-[11px] text-muted-foreground">{local.data.nearestProvince.region} · {local.data.nearestProvince.seismicZone}. Derece Deprem Bölgesi</div>
                        </div>
                        <SevTag sev={local.data.nearestProvince.overallRisk} />
                      </Link>
                    )}
                    {local.data.nearestFaultLine && (
                      <div className="text-[12px] flex justify-between gap-2">
                        <span className="text-muted-foreground shrink-0">En yakın fay</span>
                        <span className="font-medium text-right">{local.data.nearestFaultLine.name} · <span className="font-mono-data text-accent">{local.data.distanceToFaultKm?.toFixed(1)} km</span></span>
                      </div>
                    )}
                    <div className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground pt-1">25 km içindeki mahalleler</div>
                    {local.data.neighborhoods.length === 0 ? (
                      <div className="text-[12px] text-muted-foreground italic">Bu yarıçapta kayıtlı mahalle bulunamadı.</div>
                    ) : (
                      local.data.neighborhoods.slice(0, 5).map((n) => (
                        <div key={n.id} className="flex items-center justify-between text-[12px] py-1 border-b border-dashed border-border">
                          <div className="min-w-0"><div className="font-medium truncate">{n.name}</div><div className="text-[10px] text-muted-foreground font-mono-data">{n.district} · ZEMİN {n.soilClass} · {n.distanceToFaultKm.toFixed(1)} KM</div></div>
                          <SevTag sev={n.seismicRisk} />
                        </div>
                      ))
                    )}
                    <div className="text-[11px] text-muted-foreground">Yakın çevrede {local.data.nearbyEvents.length} olay kaydedildi</div>
                    <Link href="/neighborhoods" data-testid="link-probe-explore" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-accent"><MapPin className="h-3.5 w-3.5" /> Mahalle gezginini aç</Link>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="px-3.5 py-2.5 border-b border-card-border flex items-center justify-between sticky top-0 bg-card z-10">
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-accent">Gerçek zamanlı akış</div>
              <div className="font-semibold text-[13px]">Son olaylar</div>
            </div>
            <Link href="/events" data-testid="link-all-events" className="text-[11px] font-mono-data uppercase tracking-wider hover:text-accent">Tüm kayıtlar →</Link>
          </div>
          <div className="p-2 flex-1">
            {summary.isLoading && <SkRows n={8} />}
            {s && s.latestEvents.length === 0 && <EmptyState title="81 ilde sakin görünüm" body="Kayıtlı olay yok. Güncel sismik verileri çekmek için canlı eşitlemeyi başlatın." icon={<Crosshair className="h-4 w-4" />} />}
            {s?.latestEvents.map((e) => <EventRow key={e.id} e={e} onClick={() => setEventId(e.id)} />)}
          </div>
          {s && (
            <div className="border-t border-card-border p-3.5">
              <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Bölgesel yoğunluk · 30g</div>
              {s.regionalBreakdown.map((r) => {
                const max = Math.max(1, ...s.regionalBreakdown.map((x) => x.earthquakeCount + x.attackCount));
                return (
                  <div key={r.region} className="mb-1.5">
                    <div className="flex justify-between text-[11px]"><span>{r.region}</span><span className="font-mono-data text-muted-foreground">{r.earthquakeCount}/{r.attackCount}</span></div>
                    <div className="h-1.5 bg-muted flex rounded-[1px] overflow-hidden">
                      <div className="bg-[hsl(14_86%_54%)] origin-left transition-transform" style={{ width: `${(r.earthquakeCount / max) * 100}%` }} />
                      <div className="bg-[hsl(352_74%_44%)]" style={{ width: `${(r.attackCount / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
      <section className="border-t border-card-border bg-card px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
          <div className="text-[12px] leading-snug text-muted-foreground">
            <strong className="text-foreground font-semibold">Anadolu Gözlem:</strong> 81 il, 9 aktif fay hattı ve 163 mahalle için canlı USGS/EMSC deprem akışı, ACLED güvenlik kayıtları ve zemin risk analizi.{" "}
            <span className="text-foreground font-medium">Ar-Ge: Semih Tut</span> ·{" "}
            <span className="text-foreground font-medium">Proje Yöneticisi ve Geliştirici: Melis Akalin</span>
          </div>
        </div>
        <Link
          href="/about"
          data-testid="link-home-about"
          className="inline-flex items-center gap-1.5 text-[11px] font-mono-data uppercase tracking-wider text-primary hover:text-accent shrink-0"
        >
          Platform Rehberi ve Ekip <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
      <EventDetail id={eventId} onClose={() => setEventId(null)} />
    </div>
  );
}
