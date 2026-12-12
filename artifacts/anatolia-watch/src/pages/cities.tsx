import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useListProvinces, getListProvincesQueryKey, type ListProvincesRiskLevel } from "@workspace/api-client-react";
import { Search, Building2 } from "lucide-react";
import { EmptyState, ErrorState, PageHead, SevTag, Sk, fieldCls } from "@/components/bits";
import { REGIONS, fmtNum, plate, SEV_COLOR, SEV_LABEL, type Sev } from "@/lib/aw";
import { cn } from "@/lib/utils";

export default function Cities() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [zone, setZone] = useState("");
  const [risk, setRisk] = useState("");
  const params = {
    ...(search ? { search } : {}),
    ...(region ? { region } : {}),
    ...(zone ? { seismicZone: Number(zone) } : {}),
    ...(risk ? { riskLevel: risk as ListProvincesRiskLevel } : {}),
  };
  const { data, isLoading, isError, refetch } = useListProvinces(params, { query: { queryKey: getListProvincesQueryKey(params) } });

  const grouped = useMemo(() => {
    const m = new Map<string, NonNullable<typeof data>>();
    REGIONS.forEach((r) => m.set(r, []));
    (data ?? []).forEach((p) => {
      if (!m.has(p.region)) m.set(p.region, []);
      m.get(p.region)!.push(p);
    });
    return [...m.entries()].filter(([, v]) => v.length);
  }, [data]);

  return (
    <div className="p-4 md:p-6">
      <PageHead kicker="Rehber · 81 il" title="Türkiye İlleri Risk Kategorileri">
        <div className="font-mono-data text-[11px] text-muted-foreground">{data ? `${data.length} İL GÖSTERİLİYOR` : ""}</div>
      </PageHead>

      <div className="grid grid-cols-2 md:grid-cols-[1fr_190px_160px_150px] gap-2 mb-5 sticky top-0 z-10 bg-background/95 backdrop-blur py-2">
        <div className="relative col-span-2 md:col-span-1">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
          <input data-testid="input-search-province" className={cn(fieldCls, "pl-8")} placeholder="İl adı veya plaka kodu ara (ör. 34, İzmir)" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select data-testid="select-region" className={fieldCls} value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Tüm bölgeler</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select data-testid="select-zone" className={fieldCls} value={zone} onChange={(e) => setZone(e.target.value)}>
          <option value="">Tüm deprem bölgeleri</option>
          {[1, 2, 3, 4].map((z) => <option key={z} value={z}>{z}. Derece Bölge</option>)}
        </select>
        <select data-testid="select-risk" className={fieldCls} value={risk} onChange={(e) => setRisk(e.target.value)}>
          <option value="">Tüm risk düzeyleri</option>
          {(["critical", "high", "moderate", "low"] as Sev[]).map((r) => <option key={r} value={r}>{SEV_LABEL[r]}</option>)}
        </select>
      </div>

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">
          {Array.from({ length: 18 }).map((_, i) => <Sk key={i} className="h-24" />)}
        </div>
      )}
      {isError && <ErrorState what="il listesi" onRetry={() => refetch()} />}
      {data && data.length === 0 && <EmptyState title="Eşleşen il bulunamadı" body="81 ilin tamamını görmek için filtreleri esnetin veya aramayı temizleyin." icon={<Building2 className="h-4 w-4" />} />}

      <div className="space-y-6">
        {grouped.map(([reg, list]) => (
          <section key={reg} className="rise">
            <div className="flex items-baseline gap-3 mb-2 border-b-2 border-foreground pb-1">
              <h2 className="font-wide font-bold text-lg tracking-tight">{reg} Bölgesi</h2>
              <span className="font-mono-data text-[10px] text-muted-foreground">{list.length} İL · {list.filter((p) => p.overallRisk === "critical" || p.overallRisk === "high").length} YÜKSEK RİSKLİ</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2">
              {list.map((p) => (
                <Link
                  key={p.plateCode}
                  href={`/cities/${p.plateCode}`}
                  data-testid={`card-province-${p.plateCode}`}
                  className="group relative bg-card border border-card-border rounded-sm p-3 pl-4 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_-8px_hsl(205_45%_13%/0.35)] hover:border-foreground/40 transition-all overflow-hidden"
                >
                  <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: SEV_COLOR[p.overallRisk] }} />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-data text-[11px] px-1 border border-foreground/70 rounded-[2px] leading-tight">{plate(p.plateCode)}</span>
                        <span className="font-semibold text-[14px] truncate group-hover:text-accent transition-colors">{p.name}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1 truncate">{p.nearestFault}</div>
                    </div>
                    <SevTag sev={p.overallRisk} />
                  </div>
                  <div className="grid grid-cols-4 gap-1 mt-2.5 font-mono-data text-[10px]">
                    <div><div className="text-muted-foreground">DERECE</div><div className="text-[13px] font-semibold">{p.seismicZone}</div></div>
                    <div><div className="text-muted-foreground">DPR30</div><div className="text-[13px] font-semibold">{p.earthquakeCount30d}</div></div>
                    <div><div className="text-muted-foreground">GÜV30</div><div className="text-[13px] font-semibold">{p.attackCount30d}</div></div>
                    <div><div className="text-muted-foreground">MMAKS</div><div className="text-[13px] font-semibold">{p.maxMagnitude30d?.toFixed(1) ?? "—"}</div></div>
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] font-mono-data text-muted-foreground">
                    <span>NÜFUS {fmtNum(p.population)}</span>
                    {p.activeAlertCount > 0 && <span className="text-destructive">{p.activeAlertCount} UYARI</span>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
