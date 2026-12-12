import type { ReactNode } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { SEV_CLASS, SEV_LABEL, type Sev } from "@/lib/aw";

export function SevTag({ sev, className }: { sev: Sev | string; className?: string }) {
  const s = (sev as Sev) in SEV_CLASS ? (sev as Sev) : "low";
  return (
    <span
      data-testid={`tag-severity-${s}`}
      className={cn(
        "inline-flex items-center px-1.5 py-[1px] text-[10px] font-mono-data uppercase tracking-wider rounded-[2px]",
        SEV_CLASS[s],
        className,
      )}
    >
      {SEV_LABEL[s]}
    </span>
  );
}

export function Panel({
  title,
  kicker,
  right,
  children,
  className,
  bodyClass,
}: {
  title: string;
  kicker?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <section className={cn("bg-card border border-card-border rounded-sm rise", className)}>
      <header className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-card-border">
        <div className="min-w-0">
          {kicker && (
            <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-accent">{kicker}</div>
          )}
          <h2 className="font-semibold text-[13px] tracking-tight truncate">{title}</h2>
        </div>
        {right}
      </header>
      <div className={cn("p-3.5", bodyClass)}>{children}</div>
    </section>
  );
}

export function Metric({
  label,
  value,
  sub,
  tone,
  testId,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "accent" | "danger";
  testId: string;
}) {
  return (
    <div className="px-3.5 py-3 border-r border-card-border last:border-r-0 min-w-0">
      <div className="font-mono-data text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</div>
      <div
        data-testid={testId}
        className={cn(
          "font-wide font-bold text-2xl leading-tight tabular-nums mt-0.5",
          tone === "accent" && "text-accent",
          tone === "danger" && "text-destructive",
        )}
      >
        {value}
      </div>
      {sub && <div className="text-[11px] text-muted-foreground truncate">{sub}</div>}
    </div>
  );
}

export function Sk({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[2px] bg-muted", className)} />;
}

export function SkRows({ n = 6 }: { n?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex gap-3 items-center">
          <Sk className="h-8 w-8" />
          <div className="flex-1 space-y-1.5">
            <Sk className="h-3 w-3/4" />
            <Sk className="h-2.5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ onRetry, what = "veriler" }: { onRetry?: () => void; what?: string }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4 grid-lines rounded-sm border border-dashed border-destructive/40">
      <AlertTriangle className="h-6 w-6 text-destructive" />
      <div className="mt-2 font-semibold text-sm">Bağlantı kesildi — {what} yüklenemedi</div>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs">
        Gözlem istasyonu hattından yanıt alınamadı. Telemetri akışı gecikmeli olabilir.
      </p>
      {onRetry && (
        <button
          data-testid="button-retry"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-foreground text-background rounded-sm hover:bg-primary transition-colors"
        >
          <RotateCw className="h-3.5 w-3.5" /> Bağlantıyı yenile
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, body, icon }: { title: string; body?: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4 topo-bg rounded-sm border border-dashed border-border">
      <div className="relative h-10 w-10 grid place-items-center">
        <span className="absolute inset-0 rounded-full border border-primary/30" />
        <span className="absolute inset-2 rounded-full border border-primary/40" />
        <span className="text-primary">{icon}</span>
      </div>
      <div className="mt-3 font-semibold text-sm">{title}</div>
      {body && <p className="text-xs text-muted-foreground mt-1 max-w-xs">{body}</p>}
    </div>
  );
}

export function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
      <div>
        <div className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-accent">{kicker}</div>
        <h1 className="font-wide font-extrabold text-2xl md:text-3xl tracking-tight leading-none mt-1">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export const fieldCls =
  "h-8 w-full bg-background border border-input rounded-sm px-2 text-[13px] outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition";

export function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="font-mono-data text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
      {error && <span className="text-[11px] text-destructive">{error}</span>}
    </label>
  );
}
