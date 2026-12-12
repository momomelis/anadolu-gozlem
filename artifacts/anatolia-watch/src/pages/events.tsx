import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListEvents,
  getListEventsQueryKey,
  useCreateEvent,
  useListProvinces,
  getGetDashboardSummaryQueryKey,
  type ListEventsParams,
  type ListEventsCategory,
  type ListEventsSeverity,
  type EventInputCategory,
  type EventInputSeverity,
} from "@workspace/api-client-react";
import { Search, FilePlus2, X, ListFilter, ShieldCheck } from "lucide-react";
import { EventDetail } from "@/components/event-detail";
import { EventGlyph } from "@/components/event-row";
import { EmptyState, ErrorState, Field, PageHead, SevTag, Sk, fieldCls } from "@/components/bits";
import { useToast } from "@/hooks/use-toast";
import { ATTACK_SUBTYPES, QUAKE_SUBTYPES, REGIONS, SEV_LABEL, stamp, type Sev } from "@/lib/aw";
import { cn } from "@/lib/utils";

function ReportForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: provinces } = useListProvinces();
  const create = useCreateEvent();
  const [f, setF] = useState({
    category: "attack" as EventInputCategory,
    subType: ATTACK_SUBTYPES[0],
    title: "",
    description: "",
    provinceCode: "34",
    district: "",
    neighborhood: "",
    magnitude: "",
    depthKm: "",
    severity: "moderate" as EventInputSeverity,
    fatalities: "0",
    actors: "",
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (f.title.trim().length < 3) e.title = "En az 3 karakter giriniz";
    if (f.description.trim().length < 5) e.description = "Olayı kısaca açıklayınız (en az 5 karakter)";
    if (f.category === "earthquake" && f.magnitude && (Number(f.magnitude) < 0 || Number(f.magnitude) > 10)) e.magnitude = "0–10 arası";
    setErr(e);
    if (Object.keys(e).length) return;
    create.mutate(
      {
        data: {
          category: f.category,
          subType: f.subType,
          title: f.title.trim(),
          description: f.description.trim(),
          provinceCode: Number(f.provinceCode),
          district: f.district || undefined,
          neighborhood: f.neighborhood || undefined,
          magnitude: f.category === "earthquake" && f.magnitude ? Number(f.magnitude) : null,
          depthKm: f.category === "earthquake" && f.depthKm ? Number(f.depthKm) : null,
          severity: f.severity,
          fatalities: Number(f.fatalities) || 0,
          actors: f.actors || undefined,
          source: "Vatandaş / Saha Bildirimi",
        },
      },
      {
        onSuccess: (r) => {
          qc.invalidateQueries({ queryKey: getListEventsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: "Bildirim kaydedildi", description: `#${r.id} · ${r.title} — doğrulama bekleniyor` });
          onClose();
        },
        onError: () => toast({ title: "Bildirim gönderilemedi", description: "Alanları kontrol edip tekrar deneyin.", variant: "destructive" }),
      },
    );
  };

  return (
    <div className="fixed inset-0 z-[1200] grid place-items-center p-4">
      <div className="absolute inset-0 bg-[hsl(205_45%_10%/0.45)] animate-in fade-in" onClick={onClose} />
      <form onSubmit={submit} data-testid="form-report" className="relative w-full max-w-xl bg-card border border-card-border rounded-sm max-h-[92dvh] overflow-y-auto animate-in zoom-in-95 fade-in duration-200">
        <div className="bg-sidebar text-sidebar-foreground px-4 py-3 flex justify-between items-center sticky top-0 z-10">
          <div>
            <div className="font-mono-data text-[10px] tracking-[0.2em] text-sidebar-primary">SAHA BİLDİRİMİ</div>
            <div className="font-semibold text-sidebar-accent-foreground">Güvenlik olayı veya hissedilen deprem bildir</div>
          </div>
          <button type="button" data-testid="button-close-report" onClick={onClose} aria-label="Kapat"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-muted rounded-sm">
            {(["attack", "earthquake"] as const).map((c) => (
              <button
                type="button"
                key={c}
                data-testid={`button-category-${c}`}
                onClick={() => setF((p) => ({ ...p, category: c, subType: c === "attack" ? ATTACK_SUBTYPES[0] : QUAKE_SUBTYPES[0] }))}
                className={cn("h-8 text-[12px] font-semibold rounded-[2px] transition-colors", f.category === c ? "bg-card shadow-sm" : "text-muted-foreground")}
              >
                {c === "attack" ? "Güvenlik olayı" : "Hissedilen deprem"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Alt Tür">
              <select data-testid="select-report-subtype" className={fieldCls} value={f.subType} onChange={(e) => set("subType", e.target.value)}>
                {(f.category === "attack" ? ATTACK_SUBTYPES : QUAKE_SUBTYPES).map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Önem Derecesi">
              <select data-testid="select-report-severity" className={fieldCls} value={f.severity} onChange={(e) => set("severity", e.target.value)}>
                {(["critical", "high", "moderate", "low"] as Sev[]).map((s) => <option key={s} value={s}>{SEV_LABEL[s]}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Başlık" error={err.title}>
            <input data-testid="input-report-title" className={fieldCls} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Bornova'da güçlü sarsıntı hissedildi" />
          </Field>
          <Field label="Açıklama" error={err.description}>
            <textarea data-testid="input-report-description" className={cn(fieldCls, "h-20 py-1.5")} value={f.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="İl">
              <select data-testid="select-report-province" className={fieldCls} value={f.provinceCode} onChange={(e) => set("provinceCode", e.target.value)}>
                {(provinces ?? []).slice().sort((a, b) => a.plateCode - b.plateCode).map((p) => <option key={p.plateCode} value={p.plateCode}>{String(p.plateCode).padStart(2, "0")} {p.name}</option>)}
                {!provinces && <option value="34">34 İstanbul</option>}
              </select>
            </Field>
            <Field label="İlçe"><input data-testid="input-report-district" className={fieldCls} value={f.district} onChange={(e) => set("district", e.target.value)} /></Field>
            <Field label="Mahalle"><input data-testid="input-report-neighborhood" className={fieldCls} value={f.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} /></Field>
          </div>
          {f.category === "earthquake" ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tahmini büyüklük" error={err.magnitude}><input data-testid="input-report-magnitude" type="number" step="0.1" className={fieldCls} value={f.magnitude} onChange={(e) => set("magnitude", e.target.value)} /></Field>
              <Field label="Derinlik (km)"><input data-testid="input-report-depth" type="number" className={fieldCls} value={f.depthKm} onChange={(e) => set("depthKm", e.target.value)} /></Field>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Taraflar"><input data-testid="input-report-actors" className={fieldCls} value={f.actors} onChange={(e) => set("actors", e.target.value)} placeholder="Kimliği belirsiz silahlı grup" /></Field>
              <Field label="Can kaybı"><input data-testid="input-report-fatalities" type="number" min={0} className={fieldCls} value={f.fatalities} onChange={(e) => set("fatalities", e.target.value)} /></Field>
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="h-9 px-4 border border-input rounded-sm text-[13px] hover:bg-secondary">Vazgeç</button>
            <button data-testid="button-submit-report" disabled={create.isPending} className="flex-1 h-9 bg-accent text-accent-foreground font-semibold text-[13px] rounded-sm hover:brightness-95 disabled:opacity-60">
              {create.isPending ? "Gönderiliyor…" : "Bildirimi gönder"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function Events() {
  const { data: provinces } = useListProvinces();
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [category, setCategory] = useState<ListEventsCategory>("all");
  const [subType, setSubType] = useState("");
  const [region, setRegion] = useState("");
  const [prov, setProv] = useState("");
  const [sev, setSev] = useState("");
  const [minMag, setMinMag] = useState("");
  const [days, setDays] = useState("30");
  const [eventId, setEventId] = useState<number | null>(null);
  const [report, setReport] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setDq(q), 300);
    return () => clearTimeout(t.current);
  }, [q]);

  const params: ListEventsParams = {
    category,
    days: Number(days),
    limit: 300,
    ...(subType ? { subType } : {}),
    ...(region ? { region } : {}),
    ...(prov ? { provinceCode: Number(prov) } : {}),
    ...(sev ? { severity: sev as ListEventsSeverity } : {}),
    ...(minMag ? { minMagnitude: Number(minMag) } : {}),
    ...(dq ? { search: dq } : {}),
  };
  const { data, isLoading, isError, refetch, isFetching } = useListEvents(params, { query: { queryKey: getListEventsQueryKey(params) } });
  const reset = () => { setQ(""); setCategory("all"); setSubType(""); setRegion(""); setProv(""); setSev(""); setMinMag(""); setDays("30"); };

  return (
    <div className="p-4 md:p-6">
      <PageHead kicker="ACLED standardı kayıt defteri" title="Olay Gezgini ve Bildirim">
        <button data-testid="button-open-report" onClick={() => setReport(true)} className="inline-flex items-center gap-2 h-9 px-4 bg-accent text-accent-foreground font-semibold text-[13px] rounded-sm hover:brightness-95 active:scale-[.98] transition">
          <FilePlus2 className="h-4 w-4" /> Olay bildir
        </button>
      </PageHead>

      <div className="bg-card border border-card-border rounded-sm p-3 mb-3">
        <div className="flex items-center gap-2 mb-2 font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground"><ListFilter className="h-3.5 w-3.5" /> Filtreler <button data-testid="button-reset-filters" onClick={reset} className="ml-auto hover:text-accent">Sıfırla</button></div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-2">
          <div className="relative col-span-2">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input data-testid="input-search-events" className={cn(fieldCls, "pl-8")} placeholder="Başlık, taraf veya konum ara" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select data-testid="select-category" className={fieldCls} value={category} onChange={(e) => { setCategory(e.target.value as ListEventsCategory); setSubType(""); }}>
            <option value="all">Tüm kategoriler</option><option value="earthquake">Depremler</option><option value="attack">Güvenlik olayları</option>
          </select>
          <select data-testid="select-subtype" className={fieldCls} value={subType} onChange={(e) => setSubType(e.target.value)}>
            <option value="">Tüm alt türler</option>
            {(category === "earthquake" ? QUAKE_SUBTYPES : category === "attack" ? ATTACK_SUBTYPES : [...ATTACK_SUBTYPES, ...QUAKE_SUBTYPES]).map((s) => <option key={s}>{s}</option>)}
          </select>
          <select data-testid="select-region" className={fieldCls} value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Tüm bölgeler</option>{REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select data-testid="select-province" className={fieldCls} value={prov} onChange={(e) => setProv(e.target.value)}>
            <option value="">Tüm iller</option>
            {(provinces ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, "tr")).map((p) => <option key={p.plateCode} value={p.plateCode}>{p.name}</option>)}
          </select>
          <select data-testid="select-severity" className={fieldCls} value={sev} onChange={(e) => setSev(e.target.value)}>
            <option value="">Tüm dereceler</option>{(["critical", "high", "moderate", "low"] as Sev[]).map((s) => <option key={s} value={s}>{SEV_LABEL[s]}</option>)}
          </select>
          <div className="flex gap-2">
            <input data-testid="input-min-mag" type="number" step="0.5" min={0} placeholder="En az M" className={fieldCls} value={minMag} onChange={(e) => setMinMag(e.target.value)} />
            <select data-testid="select-days" className={fieldCls} value={days} onChange={(e) => setDays(e.target.value)}>
              {["1", "7", "30", "90", "365"].map((d) => <option key={d} value={d}>{d}g</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-2 font-mono-data text-[11px] text-muted-foreground">
        <span data-testid="text-event-total">{data ? `${data.total} KAYIT · GÖSTERİLEN ${data.events.length}` : "KAYITLAR YÜKLENİYOR"}{isFetching && !isLoading ? " · YENİLENİYOR" : ""}</span>
        {data && <span>EŞİTLEME {stamp(data.lastSyncedAt).toLocaleUpperCase("tr-TR")}</span>}
      </div>

      <div className="bg-card border border-card-border rounded-sm overflow-x-auto">
        <table className="w-full text-[12px] min-w-[860px]">
          <thead>
            <tr className="bg-sidebar text-sidebar-foreground font-mono-data text-[10px] uppercase tracking-widest text-left">
              <th className="px-3 py-2 w-12"></th><th className="px-3 py-2">Olay</th><th className="px-3 py-2">Alt Tür</th><th className="px-3 py-2">Konum</th><th className="px-3 py-2">Düzey</th><th className="px-3 py-2 text-right">Büyüklük/Derinlik</th><th className="px-3 py-2 text-right">Kayıp</th><th className="px-3 py-2">Tarih (TSİ)</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && Array.from({ length: 10 }).map((_, i) => (
              <tr key={i} className="border-b border-border"><td colSpan={8} className="px-3 py-2"><Sk className="h-6 w-full" /></td></tr>
            ))}
            {data?.events.map((e, i) => (
              <tr key={e.id} data-testid={`row-event-${e.id}`} onClick={() => setEventId(e.id)} className={cn("border-b border-border cursor-pointer transition-colors hover:bg-accent/10", i % 2 && "bg-secondary/40")}>
                <td className="px-3 py-1.5"><div className="scale-75 origin-left"><EventGlyph e={e} /></div></td>
                <td className="px-3 py-1.5 max-w-[280px]"><div className="font-medium truncate flex items-center gap-1.5">{e.title}{e.verified && <ShieldCheck className="h-3 w-3 text-[hsl(170_40%_36%)] shrink-0" />}</div><div className="text-[10px] text-muted-foreground truncate">{e.actors ?? e.source}</div></td>
                <td className="px-3 py-1.5 text-muted-foreground">{e.subType}</td>
                <td className="px-3 py-1.5"><div>{e.provinceName}</div><div className="text-[10px] text-muted-foreground">{[e.district, e.region].filter(Boolean).join(" · ")}</div></td>
                <td className="px-3 py-1.5"><SevTag sev={e.severity} /></td>
                <td className="px-3 py-1.5 text-right font-mono-data">{e.magnitude != null ? `M${e.magnitude.toFixed(1)}` : "—"}{e.depthKm != null && <span className="text-muted-foreground"> / {e.depthKm}km</span>}</td>
                <td className={cn("px-3 py-1.5 text-right font-mono-data", e.fatalities > 0 && "text-destructive font-semibold")}>{e.fatalities}</td>
                <td className="px-3 py-1.5 font-mono-data text-[11px] text-muted-foreground whitespace-nowrap">{stamp(e.occurredAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {isError && <div className="p-4"><ErrorState what="olay kayıtları" onRetry={() => refetch()} /></div>}
        {data && data.events.length === 0 && <div className="p-4"><EmptyState title="Filtrelere uyan olay yok" body="Zaman aralığını genişletin veya bir filtreyi kaldırın." icon={<ListFilter className="h-4 w-4" />} /></div>}
      </div>
      <EventDetail id={eventId} onClose={() => setEventId(null)} />
      {report && <ReportForm onClose={() => setReport(false)} />}
    </div>
  );
}
