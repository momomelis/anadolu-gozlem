import type { MonitoringEvent } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { ago, magColor, SEV_COLOR } from "@/lib/aw";

export function EventGlyph({ e }: { e: MonitoringEvent }) {
  if (e.category === "earthquake")
    return (
      <div
        className="h-9 w-9 shrink-0 grid place-items-center rounded-full text-[11px] font-mono-data font-semibold text-[hsl(40_40%_98%)]"
        style={{ background: magColor(e.magnitude) }}
      >
        {e.magnitude != null ? e.magnitude.toFixed(1) : "DPR"}
      </div>
    );
  return (
    <div className="h-9 w-9 shrink-0 grid place-items-center">
      <div className="h-6 w-6 rotate-45 grid place-items-center" style={{ background: SEV_COLOR[e.severity] }}>
        <span className="-rotate-45 text-[9px] font-mono-data font-bold text-[hsl(40_40%_98%)]">GÜV</span>
      </div>
    </div>
  );
}

export function EventRow({
  e,
  onClick,
  active,
}: {
  e: MonitoringEvent;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      data-testid={`row-event-${e.id}`}
      onClick={onClick}
      className={cn(
        "w-full text-left flex gap-3 items-center px-2 py-2 rounded-sm transition-colors border border-transparent",
        active ? "bg-secondary border-border" : "hover:bg-secondary/70",
      )}
    >
      <EventGlyph e={e} />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-medium truncate">{e.title}</div>
        <div className="text-[11px] text-muted-foreground font-mono-data truncate">
          {e.provinceName.toLocaleUpperCase("tr-TR")}
          {e.district ? ` · ${e.district}` : ""} · {e.subType}
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[10px] font-mono-data text-muted-foreground">{ago(e.occurredAt)}</div>
        {e.fatalities > 0 && <div className="text-[10px] font-mono-data text-destructive">{e.fatalities} CAN KAYBI</div>}
      </div>
    </button>
  );
}
