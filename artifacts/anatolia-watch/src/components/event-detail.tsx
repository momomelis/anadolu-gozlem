import { useGetEvent, getGetEventQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { X, ShieldCheck, ShieldQuestion } from "lucide-react";
import { ErrorState, SevTag, Sk } from "@/components/bits";
import { EventGlyph } from "@/components/event-row";
import { CAT_LABEL, stamp } from "@/lib/aw";

export function EventDetail({ id, onClose }: { id: number | null; onClose: () => void }) {
  const { data: e, isLoading, isError, refetch } = useGetEvent(id ?? 0, {
    query: { enabled: id != null, queryKey: getGetEventQueryKey(id ?? 0) },
  });
  if (id == null) return null;
  const row = (k: string, v: React.ReactNode) => (
    <div className="flex justify-between gap-4 py-1.5 border-b border-dashed border-border text-[12px]">
      <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  );
  return (
    <div className="fixed inset-0 z-[1200] flex justify-end" data-testid="panel-event-detail">
      <div className="absolute inset-0 bg-[hsl(205_45%_10%/0.35)] animate-in fade-in" onClick={onClose} />
      <aside className="relative w-full max-w-md h-full bg-card border-l border-card-border overflow-y-auto animate-in slide-in-from-right duration-300">
        <div className="sticky top-0 bg-sidebar text-sidebar-foreground px-4 py-3 flex items-center justify-between">
          <span className="font-mono-data text-[10px] tracking-[0.2em]">OLAY KAYDI #{id}</span>
          <button data-testid="button-close-event" onClick={onClose} className="p-1 hover:text-sidebar-primary" aria-label="Kapat">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">
          {isLoading && (
            <div className="space-y-3">
              <Sk className="h-6 w-3/4" />
              <Sk className="h-20 w-full" />
              <Sk className="h-40 w-full" />
            </div>
          )}
          {isError && <ErrorState what="olay kaydı" onRetry={() => refetch()} />}
          {e && (
            <div className="rise">
              <div className="flex gap-3 items-start">
                <EventGlyph e={e} />
                <div>
                  <div className="flex gap-2 items-center flex-wrap">
                    <SevTag sev={e.severity} />
                    <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">
                      {CAT_LABEL[e.category] ?? e.category} · {e.subType}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg leading-tight mt-1">{e.title}</h3>
                </div>
              </div>
              <p className="text-[13px] text-muted-foreground mt-3 leading-relaxed">{e.description}</p>
              <div className="mt-4">
                {row("Gerçekleşme", stamp(e.occurredAt))}
                {row(
                  "İl",
                  <Link href={`/cities/${e.provinceCode}`} className="underline decoration-accent underline-offset-2 hover:text-accent">
                    {e.provinceName}
                  </Link>,
                )}
                {row("Bölge", e.region)}
                {e.district && row("İlçe", e.district)}
                {e.neighborhood && row("Mahalle", e.neighborhood)}
                {row(
                  "Koordinat",
                  <span className="font-mono-data">
                    {e.latitude.toFixed(3)}K {e.longitude.toFixed(3)}D
                  </span>,
                )}
                {e.magnitude != null && row("Büyüklük", <span className="font-mono-data">M{e.magnitude.toFixed(1)}</span>)}
                {e.depthKm != null && row("Derinlik", <span className="font-mono-data">{e.depthKm} km</span>)}
                {row("Can Kaybı", <span className="font-mono-data">{e.fatalities}</span>)}
                {e.actors && row("Taraflar", e.actors)}
                {e.faultLineId && row("Fay Hattı Kodu", e.faultLineId)}
                {row("Kaynak", e.source)}
                {row(
                  "Doğrulama",
                  e.verified ? (
                    <span className="inline-flex items-center gap-1 text-[hsl(170_40%_32%)]">
                      <ShieldCheck className="h-3.5 w-3.5" /> Doğrulandı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <ShieldQuestion className="h-3.5 w-3.5" /> Doğrulama Bekliyor
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
