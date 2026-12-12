import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateAlertSubscription,
  useListProvinces,
  getListAlertSubscriptionsQueryKey,
} from "@workspace/api-client-react";
import { BellPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Field, fieldCls } from "@/components/bits";
import { cn } from "@/lib/utils";

export function SubscriptionForm({
  preset,
  onDone,
}: {
  preset?: { provinceCode?: number; district?: string; neighborhood?: string; label?: string };
  onDone?: () => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: provinces } = useListProvinces();
  const create = useCreateAlertSubscription();
  const [f, setF] = useState({
    label: preset?.label ?? "",
    contact: "",
    provinceCode: preset?.provinceCode ? String(preset.provinceCode) : "34",
    district: preset?.district ?? "",
    neighborhood: preset?.neighborhood ?? "",
    minMagnitude: 4,
    includeAttacks: true,
    includeEarthquakes: true,
  });
  const [err, setErr] = useState<Record<string, string>>({});

  useEffect(() => {
    if (preset)
      setF((p) => ({
        ...p,
        label: preset.label ?? p.label,
        provinceCode: preset.provinceCode ? String(preset.provinceCode) : p.provinceCode,
        district: preset.district ?? "",
        neighborhood: preset.neighborhood ?? "",
      }));
  }, [preset?.provinceCode, preset?.district, preset?.neighborhood, preset?.label]);

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!f.label.trim()) e.label = "Zorunlu alan";
    if (f.contact.trim().length < 3) e.contact = "E-posta veya telefon giriniz";
    if (!f.includeAttacks && !f.includeEarthquakes) e.types = "En az bir uyarı türü seçiniz";
    setErr(e);
    if (Object.keys(e).length) return;
    create.mutate(
      {
        data: {
          label: f.label.trim(),
          contact: f.contact.trim(),
          provinceCode: Number(f.provinceCode),
          district: f.district || undefined,
          neighborhood: f.neighborhood || undefined,
          minMagnitude: Number(f.minMagnitude),
          includeAttacks: f.includeAttacks,
          includeEarthquakes: f.includeEarthquakes,
        },
      },
      {
        onSuccess: (s) => {
          qc.invalidateQueries({ queryKey: getListAlertSubscriptionsQueryKey() });
          toast({ title: "Uyarı takibi başlatıldı", description: `${s.label} · ${s.provinceName} · M${s.minMagnitude}+` });
          setF((p) => ({ ...p, label: "", contact: "" }));
          onDone?.();
        },
        onError: () => toast({ title: "Abonelik oluşturulamadı", description: "Alanları kontrol edip tekrar deneyin.", variant: "destructive" }),
      },
    );
  };

  const toggle = (k: "includeAttacks" | "includeEarthquakes", label: string) => (
    <button
      type="button"
      data-testid={`toggle-${k}`}
      onClick={() => setF((p) => ({ ...p, [k]: !p[k] }))}
      className={cn(
        "flex-1 h-8 text-[12px] rounded-sm border transition-colors font-medium",
        f[k] ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input text-muted-foreground hover:border-primary",
      )}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Takip Adı" error={err.label}>
          <input data-testid="input-sub-label" className={fieldCls} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Ev — Kadıköy" />
        </Field>
        <Field label="İletişim" error={err.contact}>
          <input data-testid="input-sub-contact" className={fieldCls} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} placeholder="ayse@posta.tr" />
        </Field>
      </div>
      <Field label="İl">
        <select data-testid="select-sub-province" className={fieldCls} value={f.provinceCode} onChange={(e) => setF({ ...f, provinceCode: e.target.value })}>
          {(provinces ?? []).slice().sort((a, b) => a.plateCode - b.plateCode).map((p) => (
            <option key={p.plateCode} value={p.plateCode}>
              {String(p.plateCode).padStart(2, "0")} · {p.name}
            </option>
          ))}
          {!provinces && <option value={f.provinceCode}>İller yükleniyor…</option>}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="İlçe (isteğe bağlı)">
          <input data-testid="input-sub-district" className={fieldCls} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} />
        </Field>
        <Field label="Mahalle (isteğe bağlı)">
          <input data-testid="input-sub-neighborhood" className={fieldCls} value={f.neighborhood} onChange={(e) => setF({ ...f, neighborhood: e.target.value })} />
        </Field>
      </div>
      <Field label={`En düşük deprem büyüklüğü · M${f.minMagnitude.toFixed(1)}`}>
        <input data-testid="input-sub-mag" type="range" min={1} max={9} step={0.5} value={f.minMagnitude} onChange={(e) => setF({ ...f, minMagnitude: Number(e.target.value) })} className="w-full accent-[hsl(14_86%_54%)]" />
      </Field>
      <div>
        <div className="flex gap-2">
          {toggle("includeEarthquakes", "Depremler")}
          {toggle("includeAttacks", "Güvenlik olayları")}
        </div>
        {err.types && <span className="text-[11px] text-destructive">{err.types}</span>}
      </div>
      <button
        data-testid="button-sub-submit"
        disabled={create.isPending}
        className="w-full h-9 inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground font-semibold text-[13px] rounded-sm hover:brightness-95 active:scale-[.99] transition disabled:opacity-60"
      >
        <BellPlus className="h-4 w-4" /> {create.isPending ? "Kaydediliyor…" : "Uyarı takibini başlat"}
      </button>
    </form>
  );
}
