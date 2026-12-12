import { useEffect, useRef, useState } from "react";
import {
  useSearchNeighborhoods,
  getSearchNeighborhoodsQueryKey,
  useListProvinces,
  type NeighborhoodDetail,
} from "@workspace/api-client-react";
import { Search, MapPinned, Tent, Layers3, Ruler } from "lucide-react";
import { OpsMap } from "@/components/ops-map";
import { EventRow } from "@/components/event-row";
import { EventDetail } from "@/components/event-detail";
import { SubscriptionForm } from "@/components/subscription-form";
import { EmptyState, ErrorState, PageHead, Panel, SevTag, SkRows, fieldCls } from "@/components/bits";
import { cn } from "@/lib/utils";

export default function Neighborhoods() {
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [plateCode, setPlateCode] = useState("");
  const [sel, setSel] = useState<NeighborhoodDetail | null>(null);
  const [eventId, setEventId] = useState<number | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setDq(q), 300);
    return () => clearTimeout(t.current);
  }, [q]);

  const { data: provinces } = useListProvinces();
  const params = { ...(dq ? { q: dq } : {}), ...(plateCode ? { plateCode: Number(plateCode) } : {}) };
  const list = useSearchNeighborhoods(params, { query: { queryKey: getSearchNeighborhoodsQueryKey(params) } });
  const nearParams = sel ? { lat: sel.latitude, lng: sel.longitude, radiusKm: 30 } : {};
  const near = useSearchNeighborhoods(nearParams, { query: { enabled: !!sel, queryKey: getSearchNeighborhoodsQueryKey(nearParams) } });

  return (
    <div className="p-4 md:p-6">
      <PageHead kicker="Mahalle ve ilçe gezgini" title="Mahalle ve Yerel Bölge Arama" />
      <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-2 mb-4">
        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
          <input data-testid="input-search-neighborhood" className={cn(fieldCls, "pl-8")} placeholder="Mahalle, ilçe veya il ara — ör. Moda, Antakya, Bornova, Avcılar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select data-testid="select-nb-province" className={fieldCls} value={plateCode} onChange={(e) => setPlateCode(e.target.value)}>
          <option value="">Tüm iller</option>
          {(provinces ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, "tr")).map((p) => <option key={p.plateCode} value={p.plateCode}>{p.name}</option>)}
        </select>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-4">
        <Panel kicker="Sonuçlar" title={list.data ? `${list.data.neighborhoods.length} yerel bölge` : "Aranıyor"} bodyClass="p-0">
          <div className="max-h-[70dvh] overflow-y-auto">
            {list.isLoading && <div className="p-3"><SkRows n={8} /></div>}
            {list.isError && <div className="p-3"><ErrorState what="mahalle listesi" onRetry={() => list.refetch()} /></div>}
            {list.data && list.data.neighborhoods.length === 0 && (
              <div className="p-3"><EmptyState title="Yerel bölge bulunamadı" body="Farklı bir ilçe adı deneyin veya il filtresini değiştirin." icon={<MapPinned className="h-4 w-4" />} /></div>
            )}
            {list.data?.neighborhoods.map((n) => (
              <button
                key={n.id}
                data-testid={`button-select-nb-${n.id}`}
                onClick={() => setSel(n)}
                className={cn("w-full text-left px-3.5 py-2.5 border-b border-border flex gap-3 items-center transition-colors relative", sel?.id === n.id ? "bg-secondary" : "hover:bg-secondary/60")}
              >
                {sel?.id === n.id && <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent" />}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-[13px] truncate">{n.name}</div>
                  <div className="text-[10px] font-mono-data text-muted-foreground truncate">{n.district.toLocaleUpperCase("tr-TR")} · {n.provinceName.toLocaleUpperCase("tr-TR")}</div>
                </div>
                <SevTag sev={n.seismicRisk} />
              </button>
            ))}
          </div>
        </Panel>

        {!sel ? (
          <div className="grid-lines border border-dashed border-border rounded-sm grid place-items-center min-h-[420px]">
            <EmptyState title="Bir mahalle veya yerel bölge seçin" body="Fay hattına mesafe, zemin sınıfı, AFAD toplanma alanı ve yakın çevredeki son olayları görmek için soldaki listeden seçim yapın." icon={<MapPinned className="h-4 w-4" />} />
          </div>
        ) : (
          <div className="space-y-4 rise" key={sel.id}>
            <div className="bg-sidebar text-sidebar-foreground rounded-sm p-4">
              <div className="font-mono-data text-[10px] tracking-[0.2em] text-sidebar-primary">{sel.region.toLocaleUpperCase("tr-TR")} · {sel.provinceName.toLocaleUpperCase("tr-TR")} · {sel.district.toLocaleUpperCase("tr-TR")}</div>
              <div className="flex items-center gap-3 mt-1">
                <h2 className="font-wide font-extrabold text-2xl text-sidebar-accent-foreground" data-testid="text-nb-name">{sel.name}</h2>
                <SevTag sev={sel.seismicRisk} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                {[
                  { i: Ruler, k: "Faya Mesafe", v: `${sel.distanceToFaultKm.toFixed(1)} km`, s: sel.nearestFaultName },
                  { i: Layers3, k: "Zemin Sınıfı", v: sel.soilClass, s: "TBDY / NEHRP zemin sınıfı" },
                  { i: Tent, k: "Toplanma Alanı", v: sel.assemblyArea, s: "AFAD belirlenmiş alan" },
                  { i: MapPinned, k: "Yakın Olaylar", v: String(sel.recentEventCount), s: `${sel.latitude.toFixed(3)}K, ${sel.longitude.toFixed(3)}D` },
                ].map((x) => (
                  <div key={x.k} className="border border-sidebar-border rounded-sm p-2.5">
                    <x.i className="h-4 w-4 text-sidebar-primary" />
                    <div className="font-mono-data text-[9px] tracking-widest mt-1.5 opacity-60">{x.k.toLocaleUpperCase("tr-TR")}</div>
                    <div className="font-semibold text-[14px] text-sidebar-accent-foreground leading-tight">{x.v}</div>
                    <div className="text-[10px] opacity-60 truncate">{x.s}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid xl:grid-cols-2 gap-4">
              <div className="h-[300px] relative border border-card-border rounded-sm overflow-hidden">
                <OpsMap className="absolute inset-0" center={[sel.latitude, sel.longitude]} zoom={10} probe={{ lat: sel.latitude, lng: sel.longitude }} events={near.data?.nearbyEvents} showMarkers faults={near.data?.nearestFaultLine ? [near.data.nearestFaultLine] : []} showFaults onEvent={(e) => setEventId(e.id)} />
              </div>
              <Panel kicker="30 km yarıçap" title="Yakındaki son olaylar" bodyClass="p-2 max-h-[300px] overflow-y-auto">
                {near.isLoading && <SkRows n={4} />}
                {near.isError && <ErrorState what="yakın olaylar" onRetry={() => near.refetch()} />}
                {near.data && near.data.nearbyEvents.length === 0 && <EmptyState title="Yakın çevrede olay yok" body="Son dönemde 30 km yarıçapında kayıtlı olay bulunmuyor." icon={<MapPinned className="h-4 w-4" />} />}
                {near.data?.nearbyEvents.map((e) => <EventRow key={e.id} e={e} onClick={() => setEventId(e.id)} />)}
              </Panel>
            </div>
            <Panel kicker="Uyarı takibi" title={`${sel.name} için abone ol`}>
              <SubscriptionForm preset={{ provinceCode: sel.provinceCode, district: sel.district, neighborhood: sel.name, label: `${sel.name}, ${sel.district}` }} />
            </Panel>
          </div>
        )}
      </div>
      <EventDetail id={eventId} onClose={() => setEventId(null)} />
    </div>
  );
}
