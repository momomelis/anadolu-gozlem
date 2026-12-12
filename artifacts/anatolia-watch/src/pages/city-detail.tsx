import { useState } from "react";
import { Link, useParams } from "wouter";
import { useGetProvince, getGetProvinceQueryKey, type NeighborhoodDetail } from "@workspace/api-client-react";
import { ArrowLeft, MapPinned, Siren, Waves, BellPlus } from "lucide-react";
import { OpsMap } from "@/components/ops-map";
import { EventRow } from "@/components/event-row";
import { EventDetail } from "@/components/event-detail";
import { SubscriptionForm } from "@/components/subscription-form";
import { EmptyState, ErrorState, Metric, Panel, SevTag, Sk } from "@/components/bits";
import { ago, fmtNum, plate } from "@/lib/aw";
import { cn } from "@/lib/utils";

export default function CityDetail() {
  const params = useParams<{ plateCode: string }>();
  const code = Number(params.plateCode);
  const { data, isLoading, isError, refetch } = useGetProvince(code, {
    query: { enabled: !!code, queryKey: getGetProvinceQueryKey(code) },
  });
  const [eventId, setEventId] = useState<number | null>(null);
  const [nb, setNb] = useState<NeighborhoodDetail | null>(null);

  if (isLoading)
    return (
      <div className="p-6 space-y-4">
        <Sk className="h-10 w-72" />
        <Sk className="h-20 w-full" />
        <div className="grid md:grid-cols-2 gap-4"><Sk className="h-80" /><Sk className="h-80" /></div>
      </div>
    );
  if (isError || !data)
    return (
      <div className="p-6 max-w-lg">
        <ErrorState what={`${params.plateCode} numaralı il`} onRetry={() => refetch()} />
        <Link href="/cities" className="mt-3 inline-block text-sm text-primary hover:text-accent">← İl rehberine dön</Link>
      </div>
    );

  const p = data.province;
  return (
    <div className="p-4 md:p-6">
      <Link href="/cities" data-testid="link-back" className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-accent mb-3"><ArrowLeft className="h-3.5 w-3.5" /> Tüm iller</Link>
      <div className="flex flex-wrap items-end gap-4 mb-4">
        <div className="font-mono-data text-4xl md:text-5xl font-semibold px-3 border-[3px] border-foreground rounded-sm leading-tight">{plate(p.plateCode)}</div>
        <div>
          <div className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-accent">{p.region} Bölgesi · {p.seismicZone}. Derece Deprem Bölgesi</div>
          <h1 className="font-wide font-extrabold text-3xl md:text-4xl tracking-tight leading-none" data-testid="text-province-name">{p.name}</h1>
        </div>
        <div className="ml-auto flex gap-2 items-center"><span className="text-[11px] text-muted-foreground">Genel Risk</span><SevTag sev={p.overallRisk} className="text-[12px] px-2 py-0.5" /><span className="text-[11px] text-muted-foreground ml-2">Güvenlik</span><SevTag sev={p.securityRisk} className="text-[12px] px-2 py-0.5" /></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 bg-card border border-card-border rounded-sm mb-4">
        <Metric testId="metric-pop" label="Nüfus" value={fmtNum(p.population)} />
        <Metric testId="metric-eq" label="Deprem (30g)" value={p.earthquakeCount30d} />
        <Metric testId="metric-atk" label="Güvenlik (30g)" value={p.attackCount30d} />
        <Metric testId="metric-mmax" label="En Yüksek (30g)" value={p.maxMagnitude30d != null ? `M${p.maxMagnitude30d.toFixed(1)}` : "—"} tone="accent" />
        <Metric testId="metric-alerts" label="Aktif Uyarı" value={p.activeAlertCount} tone={p.activeAlertCount ? "danger" : undefined} />
      </div>

      {data.activeAlerts.length > 0 && (
        <div className="mb-4 space-y-1.5">
          {data.activeAlerts.map((a) => (
            <div key={a.id} data-testid={`alert-${a.id}`} className="flex items-center gap-3 px-3 py-2 bg-destructive/10 border-l-4 border-destructive rounded-sm text-[12px]">
              <Siren className="h-4 w-4 text-destructive shrink-0" />
              <SevTag sev={a.severity} />
              <span className="font-semibold">{a.title}</span>
              <span className="text-muted-foreground truncate hidden md:inline">{a.message}</span>
              <span className="ml-auto font-mono-data text-[10px] text-muted-foreground shrink-0">{ago(a.issuedAt)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-4">
        <div className="space-y-4">
          <div className="h-[360px] border border-card-border rounded-sm overflow-hidden relative">
            <OpsMap className="absolute inset-0" center={[p.latitude, p.longitude]} zoom={8} faults={data.nearbyFaultLines} showFaults events={data.recentEvents} showMarkers probe={nb ? { lat: nb.latitude, lng: nb.longitude } : null} onEvent={(e) => setEventId(e.id)} />
          </div>
          <Panel kicker="Tektonik etki alanı" title={`Yakındaki fay hatları · ${data.nearbyFaultLines.length}`}>
            {data.nearbyFaultLines.length === 0 ? (
              <EmptyState title="Yakın mesafede kayıtlı fay yok" body={`En yakın ana fay yapısı: ${p.nearestFault}`} icon={<Waves className="h-4 w-4" />} />
            ) : (
              <div className="divide-y divide-dashed divide-border">
                {data.nearbyFaultLines.map((f) => (
                  <div key={f.id} className="py-2 flex gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><span className="font-semibold text-[13px]">{f.name}</span><SevTag sev={f.stressLevel} /></div>
                      <div className="text-[11px] text-muted-foreground">{f.turkishName} · {f.faultType}</div>
                      <p className="text-[12px] mt-1 line-clamp-2">{f.description}</p>
                    </div>
                    <div className="font-mono-data text-[10px] text-right shrink-0 leading-relaxed">
                      <div>{f.lengthKm} KM</div><div>{f.slipRateMmYr} MM/YIL</div><div className="text-accent">MMAKS {f.maxHistoricalMagnitude}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
          <Panel kicker="Kayıtlar" title="Son olaylar" bodyClass="p-2">
            {data.recentEvents.length === 0 ? (
              <EmptyState title="Son 30 günde kayıtlı olay yok" body="Bu ilde son dönemde kayda değer bir hareketlilik izlenmedi." icon={<Waves className="h-4 w-4" />} />
            ) : (
              data.recentEvents.map((e) => <EventRow key={e.id} e={e} onClick={() => setEventId(e.id)} />)
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel kicker="İlçeler ve mahalleler" title={`Yerel bölgeler · ${data.neighborhoods.length}`} bodyClass="p-0">
            {data.neighborhoods.length === 0 ? (
              <div className="p-3"><EmptyState title="Kayıtlı mahalle bulunamadı" icon={<MapPinned className="h-4 w-4" />} /></div>
            ) : (
              <div className="max-h-[420px] overflow-y-auto">
                {data.neighborhoods.map((n) => (
                  <button
                    key={n.id}
                    data-testid={`button-neighborhood-${n.id}`}
                    onClick={() => setNb(nb?.id === n.id ? null : n)}
                    className={cn("w-full text-left px-3.5 py-2 border-b border-border flex items-center gap-3 transition-colors", nb?.id === n.id ? "bg-secondary" : "hover:bg-secondary/60")}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate">{n.name}</div>
                      <div className="text-[10px] font-mono-data text-muted-foreground">{n.district.toLocaleUpperCase("tr-TR")} · ZEMİN {n.soilClass} · FAYA {n.distanceToFaultKm.toFixed(1)} KM</div>
                      {nb?.id === n.id && (
                        <div className="mt-1.5 text-[11px] space-y-0.5 rise">
                          <div><span className="text-muted-foreground">En yakın fay:</span> {n.nearestFaultName}</div>
                          <div><span className="text-muted-foreground">AFAD Toplanma Alanı:</span> {n.assemblyArea}</div>
                          <div><span className="text-muted-foreground">Yakın olay sayısı:</span> {n.recentEventCount}</div>
                        </div>
                      )}
                    </div>
                    <SevTag sev={n.seismicRisk} />
                  </button>
                ))}
              </div>
            )}
          </Panel>
          <Panel kicker="Uyarı aboneliği" title={nb ? `${nb.name} için takip` : `${p.name} için takip`} right={<BellPlus className="h-4 w-4 text-accent" />}>
            <SubscriptionForm preset={{ provinceCode: p.plateCode, district: nb?.district, neighborhood: nb?.name, label: nb ? `${nb.name}, ${nb.district}` : p.name }} />
          </Panel>
        </div>
      </div>
      <EventDetail id={eventId} onClose={() => setEventId(null)} />
    </div>
  );
}
