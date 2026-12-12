import { useState } from "react";
import { Link } from "wouter";
import { useGetAnalyticsOverview, getGetAnalyticsOverviewQueryKey, useListFaultLines } from "@workspace/api-client-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { ErrorState, PageHead, Panel, SevTag, Sk } from "@/components/bits";
import { SEV_COLOR } from "@/lib/aw";
import { cn } from "@/lib/utils";

const tip = {
  contentStyle: { background: "hsl(205 45% 12%)", border: "none", borderRadius: 3, color: "hsl(40 30% 92%)", fontSize: 11, fontFamily: "IBM Plex Mono" },
  labelStyle: { color: "hsl(14 86% 60%)" },
};
const axis = { fontSize: 10, fontFamily: "IBM Plex Mono", fill: "hsl(205 14% 40%)" };

export default function Analytics() {
  const [days, setDays] = useState(30);
  const p = { days };
  const { data, isLoading, isError, refetch } = useGetAnalyticsOverview(p, { query: { queryKey: getGetAnalyticsOverviewQueryKey(p) } });
  const faults = useListFaultLines();

  return (
    <div className="p-4 md:p-6">
      <PageHead kicker="Analiz masası" title="Sismik ve Güvenlik İstihbaratı">
        <div className="flex border border-border rounded-sm overflow-hidden bg-card">
          {[7, 30, 90].map((d) => (
            <button key={d} data-testid={`button-days-${d}`} onClick={() => setDays(d)} className={cn("px-3 h-8 font-mono-data text-[11px] transition-colors", days === d ? "bg-foreground text-background" : "hover:bg-secondary")}>{d}G</button>
          ))}
        </div>
      </PageHead>
      {isError && <ErrorState what="analiz verileri" onRetry={() => refetch()} />}
      {isLoading && <div className="grid md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <Sk key={i} className="h-72" />)}</div>}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
          <Panel className="lg:col-span-6" kicker={`${days} günlük eğilim`} title="Günlük deprem ve güvenlik olayı karşılaştırması" right={<div className="flex gap-3 font-mono-data text-[10px]"><span className="flex items-center gap-1"><span className="h-2 w-3 bg-[hsl(14_86%_54%)]" />DEPREMLER</span><span className="flex items-center gap-1"><span className="h-2 w-3 bg-[hsl(352_74%_44%)]" />GÜVENLİK</span></div>}>
            <div className="h-64">
              <ResponsiveContainer>
                <AreaChart data={data.dailyTrends} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="gq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="hsl(14 86% 54%)" stopOpacity={0.45} /><stop offset="1" stopColor="hsl(14 86% 54%)" stopOpacity={0} /></linearGradient>
                    <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="hsl(352 74% 44%)" stopOpacity={0.35} /><stop offset="1" stopColor="hsl(352 74% 44%)" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(38 18% 82%)" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="date" tick={axis} tickFormatter={(d) => { try { return format(new Date(d), "dd MMM", { locale: tr }); } catch { return d; } }} />
                  <YAxis tick={axis} allowDecimals={false} />
                  <Tooltip {...tip} formatter={(val: number, name: string) => [val, name === "earthquakes" ? "Depremler" : "Güvenlik Olayları"]} />
                  <Area type="monotone" dataKey="earthquakes" stroke="hsl(14 86% 54%)" strokeWidth={2} fill="url(#gq)" />
                  <Area type="monotone" dataKey="attacks" stroke="hsl(352 74% 44%)" strokeWidth={2} fill="url(#ga)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="lg:col-span-3" kicker="ACLED sınıflandırması" title="Güvenlik olayı alt tür dağılımı">
            <div className="space-y-2">
              {data.attackSubTypes.length === 0 && <div className="text-[12px] text-muted-foreground">Bu dönemde güvenlik olayı kaydı yok.</div>}
              {data.attackSubTypes.map((c) => {
                const max = Math.max(1, ...data.attackSubTypes.map((x) => x.count));
                return (
                  <div key={c.name}>
                    <div className="flex justify-between text-[12px]"><span>{c.name}</span><span className="font-mono-data">{c.count}</span></div>
                    <div className="h-2 bg-muted rounded-[1px] overflow-hidden"><div className="h-full bg-[hsl(352_74%_44%)] transition-all duration-700" style={{ width: `${(c.count / max) * 100}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="lg:col-span-3" kicker="Gutenberg–Richter" title="Deprem büyüklük dağılımı">
            <div className="h-56">
              <ResponsiveContainer>
                <BarChart data={data.magnitudeDistribution} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid stroke="hsl(38 18% 82%)" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="name" tick={axis} />
                  <YAxis tick={axis} allowDecimals={false} />
                  <Tooltip {...tip} formatter={(val: number) => [val, "Deprem sayısı"]} cursor={{ fill: "hsl(40 24% 88%)" }} />
                  <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                    {data.magnitudeDistribution.map((_, i) => (
                      <Cell key={i} fill={["hsl(196 64% 34%)", "hsl(196 50% 44%)", "hsl(40 90% 46%)", "hsl(14 86% 52%)", "hsl(352 74% 44%)", "hsl(352 74% 34%)"][Math.min(i, 5)]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="lg:col-span-4" kicker="7 coğrafi bölge" title="Bölgesel risk karşılaştırması" bodyClass="p-0 overflow-x-auto">
            <table className="w-full text-[12px] min-w-[520px]">
              <thead><tr className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground text-left border-b border-border"><th className="px-3.5 py-2">Bölge</th><th className="px-2 py-2 text-right">İl</th><th className="px-2 py-2 text-right">Deprem</th><th className="px-2 py-2 text-right">Güvenlik</th><th className="px-2 py-2 text-right">Yüksek Riskli</th><th className="px-3.5 py-2 text-right">Mmaks</th></tr></thead>
              <tbody>
                {data.regionalBreakdown.map((r) => {
                  const ratio = r.provinceCount ? r.highRiskProvinces / r.provinceCount : 0;
                  return (
                    <tr key={r.region} className="border-b border-border hover:bg-secondary/50 transition-colors">
                      <td className="px-3.5 py-2 font-medium">{r.region}</td>
                      <td className="px-2 py-2 text-right font-mono-data">{r.provinceCount}</td>
                      <td className="px-2 py-2 text-right font-mono-data">{r.earthquakeCount}</td>
                      <td className="px-2 py-2 text-right font-mono-data">{r.attackCount}</td>
                      <td className="px-2 py-2 text-right"><div className="inline-flex items-center gap-2"><div className="w-14 h-1.5 bg-muted"><div className="h-full bg-accent" style={{ width: `${ratio * 100}%` }} /></div><span className="font-mono-data">{r.highRiskProvinces}</span></div></td>
                      <td className="px-3.5 py-2 text-right font-mono-data font-semibold">{r.maxMagnitude?.toFixed(1) ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>

          <Panel className="lg:col-span-2" kicker="Yoğunluk odakları" title="En hareketli iller" bodyClass="p-1.5">
            {data.topProvinces.map((p, i) => (
              <Link key={p.plateCode} href={`/cities/${p.plateCode}`} data-testid={`link-top-province-${p.plateCode}`} className="flex items-center gap-2.5 px-2 py-1.5 rounded-sm hover:bg-secondary transition-colors">
                <span className="font-mono-data text-[11px] w-5 text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-[13px] font-medium truncate">{p.name}</span>
                <span className="font-mono-data text-[10px] text-muted-foreground">{p.earthquakeCount30d}/{p.attackCount30d}</span>
                <SevTag sev={p.overallRisk} />
              </Link>
            ))}
          </Panel>

          <Panel className="lg:col-span-6" kicker="Tektonik gerilim" title="Fay hatları gerilim durumu">
            {faults.isLoading && <Sk className="h-32" />}
            {faults.isError && <ErrorState what="fay hatları" onRetry={() => faults.refetch()} />}
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
              {faults.data?.slice().sort((a, b) => ["critical", "high", "moderate", "low"].indexOf(a.stressLevel) - ["critical", "high", "moderate", "low"].indexOf(b.stressLevel)).map((f) => (
                <div key={f.id} className="border border-border rounded-sm p-2.5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ background: SEV_COLOR[f.stressLevel] }} />
                  <div className="flex justify-between items-start gap-2"><div className="font-semibold text-[13px] leading-tight">{f.name}</div><SevTag sev={f.stressLevel} /></div>
                  <div className="text-[11px] text-muted-foreground">{f.turkishName}</div>
                  <div className="grid grid-cols-3 mt-2 font-mono-data text-[10px]">
                    <div><div className="text-muted-foreground">KAYMA</div><div className="font-semibold text-[12px]">{f.slipRateMmYr}</div></div>
                    <div><div className="text-muted-foreground">MMAKS</div><div className="font-semibold text-[12px]">{f.maxHistoricalMagnitude}</div></div>
                    <div><div className="text-muted-foreground">SON KAYIT</div><div className="font-semibold text-[12px]">{f.recentQuakeCount}</div></div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
