import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListActiveAlerts,
  getListActiveAlertsQueryKey,
  useListAlertSubscriptions,
  getListAlertSubscriptionsQueryKey,
  useDeleteAlertSubscription,
  useListProvinces,
  type ListActiveAlertsSeverity,
} from "@workspace/api-client-react";
import { BellOff, BellRing, Siren, Trash2, Radio } from "lucide-react";
import { SubscriptionForm } from "@/components/subscription-form";
import { EmptyState, ErrorState, PageHead, Panel, SevTag, SkRows, fieldCls } from "@/components/bits";
import { useToast } from "@/hooks/use-toast";
import { ago, CAT_LABEL, SEV_COLOR, SEV_LABEL, type Sev } from "@/lib/aw";
import { cn } from "@/lib/utils";

export default function Alerts() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [sev, setSev] = useState("");
  const [prov, setProv] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const { data: provinces } = useListProvinces();
  const params = { ...(sev ? { severity: sev as ListActiveAlertsSeverity } : {}), ...(prov ? { plateCode: Number(prov) } : {}) };
  const alerts = useListActiveAlerts(params, { query: { queryKey: getListActiveAlertsQueryKey(params), refetchInterval: 60000 } });
  const subs = useListAlertSubscriptions();
  const del = useDeleteAlertSubscription();

  const remove = (id: number) =>
    del.mutate(
      { id },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListAlertSubscriptionsQueryKey() });
          toast({ title: "Uyarı takibi kaldırıldı" });
          setConfirmId(null);
        },
        onError: () => toast({ title: "Kaldırılamadı", variant: "destructive" }),
      },
    );

  return (
    <div className="p-4 md:p-6">
      <PageHead kicker="Uyarı merkezi" title="Gerçek Zamanlı Uyarılar ve Abonelikler" />
      <div className="grid lg:grid-cols-[1fr_400px] gap-4">
        <Panel
          kicker="Canlı"
          title={`Aktif uyarılar${alerts.data ? ` · ${alerts.data.length}` : ""}`}
          right={
            <div className="flex gap-2">
              <select data-testid="select-alert-severity" className={cn(fieldCls, "w-32")} value={sev} onChange={(e) => setSev(e.target.value)}>
                <option value="">Tüm düzeyler</option>
                {(["critical", "high", "moderate", "low"] as Sev[]).map((s) => <option key={s} value={s}>{SEV_LABEL[s]}</option>)}
              </select>
              <select data-testid="select-alert-province" className={cn(fieldCls, "w-36")} value={prov} onChange={(e) => setProv(e.target.value)}>
                <option value="">Tüm iller</option>
                {(provinces ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, "tr")).map((p) => <option key={p.plateCode} value={p.plateCode}>{p.name}</option>)}
              </select>
            </div>
          }
        >
          {alerts.isLoading && <SkRows n={6} />}
          {alerts.isError && <ErrorState what="uyarılar" onRetry={() => alerts.refetch()} />}
          {alerts.data && alerts.data.length === 0 && <EmptyState title="Aktif uyarı bulunmuyor" body="Bu filtreyle eşleşen bir uyarı yok. Gözlem ağı dinlemeye devam ediyor." icon={<Radio className="h-4 w-4" />} />}
          <div className="space-y-2">
            {alerts.data?.map((a, i) => (
              <article key={a.id} data-testid={`card-alert-${a.id}`} className="relative border border-border rounded-sm p-3 pl-4 bg-background hover:border-foreground/40 transition-colors rise" style={{ animationDelay: `${i * 30}ms` }}>
                <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: SEV_COLOR[a.severity] }} />
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {a.severity === "critical" ? <Siren className="h-4 w-4 text-destructive" /> : <BellRing className="h-4 w-4 text-accent" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SevTag sev={a.severity} />
                      <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">{CAT_LABEL[a.category] ?? a.category}</span>
                      {a.magnitude != null && <span className="font-mono-data text-[11px] font-semibold text-accent">M{a.magnitude.toFixed(1)}</span>}
                    </div>
                    <h3 className="font-semibold text-[14px] mt-1">{a.title}</h3>
                    <p className="text-[12px] text-muted-foreground mt-0.5">{a.message}</p>
                    <div className="mt-1.5 font-mono-data text-[10px] text-muted-foreground flex gap-3">
                      <Link href={`/cities/${a.provinceCode}`} className="hover:text-accent underline-offset-2 hover:underline">{a.provinceName.toLocaleUpperCase("tr-TR")}{a.district ? ` · ${a.district.toLocaleUpperCase("tr-TR")}` : ""}</Link>
                      <span>{ago(a.issuedAt).toLocaleUpperCase("tr-TR")}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel kicker="Yeni takip" title="Uyarılara abone ol">
            <SubscriptionForm />
          </Panel>
          <Panel kicker="Etkin" title={`Kayıtlı takipleriniz${subs.data ? ` · ${subs.data.length}` : ""}`} bodyClass="p-2">
            {subs.isLoading && <SkRows n={3} />}
            {subs.isError && <ErrorState what="abonelikler" onRetry={() => subs.refetch()} />}
            {subs.data && subs.data.length === 0 && <EmptyState title="Henüz takip eklenmedi" body="İl, ilçe veya mahalle bazlı anlık bildirim almak için yukarıdan yeni takip oluşturun." icon={<BellOff className="h-4 w-4" />} />}
            {subs.data?.map((s) => (
              <div key={s.id} data-testid={`card-sub-${s.id}`} className="p-2.5 border-b border-border last:border-0 flex items-start gap-3 group">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[13px] truncate">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{[s.neighborhood, s.district, s.provinceName].filter(Boolean).join(", ")}</div>
                  <div className="flex gap-1.5 mt-1.5 font-mono-data text-[10px]">
                    <span className="px-1.5 bg-secondary rounded-[2px]">M{s.minMagnitude}+</span>
                    {s.includeEarthquakes && <span className="px-1.5 bg-accent/15 text-accent rounded-[2px]">DEPREM</span>}
                    {s.includeAttacks && <span className="px-1.5 bg-destructive/15 text-destructive rounded-[2px]">GÜVENLİK</span>}
                    <span className="text-muted-foreground truncate">{s.contact}</span>
                  </div>
                </div>
                {confirmId === s.id ? (
                  <div className="flex gap-1 rise">
                    <button data-testid={`button-confirm-delete-${s.id}`} disabled={del.isPending} onClick={() => remove(s.id)} className="h-7 px-2 text-[11px] bg-destructive text-destructive-foreground rounded-sm">{del.isPending ? "…" : "Sil"}</button>
                    <button data-testid={`button-cancel-delete-${s.id}`} onClick={() => setConfirmId(null)} className="h-7 px-2 text-[11px] border border-input rounded-sm">Vazgeç</button>
                  </div>
                ) : (
                  <button data-testid={`button-delete-sub-${s.id}`} onClick={() => setConfirmId(s.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors" aria-label="Aboneliği sil"><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
