import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Activity, Bell, BarChart3, Map as MapIcon, MapPinned, Building2, Menu, X, Shield, Info } from "lucide-react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { ago } from "@/lib/aw";

const NAV = [
  { href: "/", label: "Operasyon Haritası", code: "HRT", icon: MapIcon },
  { href: "/cities", label: "81 İl Rehberi", code: "İLR", icon: Building2 },
  { href: "/neighborhoods", label: "Mahalle ve Bölgeler", code: "MHL", icon: MapPinned },
  { href: "/events", label: "Olay Kayıtları", code: "OLY", icon: Activity },
  { href: "/alerts", label: "Uyarı Merkezi", code: "UYR", icon: Bell },
  { href: "/analytics", label: "Analiz ve İstihbarat", code: "ANL", icon: BarChart3 },
  { href: "/about", label: "Platform ve Ekip", code: "HKK", icon: Info },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
      <rect x="1" y="1" width="30" height="30" rx="2" fill="none" stroke="hsl(14 86% 54%)" strokeWidth="1.5" />
      <path d="M4 20 L9 20 L11 12 L14 25 L17 7 L20 22 L22 17 L28 17" fill="none" stroke="hsl(40 40% 95%)" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  const { data } = useGetDashboardSummary();
  const isActive = (h: string) => (h === "/" ? loc === "/" : loc.startsWith(h));

  const nav = (
    <nav className="flex flex-col gap-0.5 px-2">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onClick={() => setOpen(false)}
          data-testid={`link-nav-${n.code.toLowerCase()}`}
          className={cn(
            "group flex items-center gap-3 px-2.5 py-2 rounded-sm text-[13px] transition-colors relative",
            isActive(n.href)
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60",
          )}
        >
          {isActive(n.href) && <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-sidebar-primary" />}
          <n.icon className="h-4 w-4 shrink-0" />
          <span className="flex-1">{n.label}</span>
          <span className="font-mono-data text-[9px] tracking-widest opacity-50 group-hover:opacity-90">{n.code}</span>
        </Link>
      ))}
    </nav>
  );

  const dedication = (
    <div className="mx-3 mt-auto mb-2 p-3 rounded-sm border border-[hsl(14_86%_54%/0.45)] bg-[hsl(14_86%_54%/0.1)] text-sidebar-foreground">
      <div className="flex items-center gap-1.5 font-mono-data text-[9px] tracking-[0.18em] text-sidebar-primary uppercase font-semibold">
        <Shield className="h-3.5 w-3.5 shrink-0" />
        AFAD'A İTHAFEN
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-sidebar-foreground/90">
        Bu platform, T.C. İçişleri Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı (<strong className="font-semibold text-sidebar-accent-foreground">AFAD</strong>) ve sahadaki tüm arama-kurtarma kahramanlarına ithaf edilmiştir.
      </p>
    </div>
  );

  const status = (
    <div className="mx-3 mb-3 p-3 rounded-sm border border-sidebar-border bg-sidebar-accent/40 font-mono-data text-[10px] leading-relaxed text-sidebar-foreground/70">
      <div className="flex items-center gap-2 text-sidebar-foreground">
        <span className="relative h-2 w-2">
          <span className="absolute inset-0 rounded-full bg-sidebar-primary pulse-ring" />
          <span className="absolute inset-0 rounded-full bg-sidebar-primary" />
        </span>
        CANLI YAYIN HATTI
      </div>
      <div className="mt-1.5">İZLENEN İL {data?.totalProvincesMonitored ?? "—"}/81</div>
      <div>SON EŞİTLEME {data ? ago(data.lastSyncedAt).toLocaleUpperCase("tr-TR") : "—"}</div>
      <div className="text-sidebar-primary">KRİTİK UYARI {data?.criticalAlertsCount ?? "—"}</div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] flex bg-background">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground sticky top-0 h-[100dvh]">
        <div className="flex items-center gap-2.5 px-4 py-4">
          <Mark />
          <div>
            <div className="font-wide font-extrabold text-[15px] tracking-tight leading-none text-sidebar-accent-foreground">ANADOLU GÖZLEM</div>
            <div className="font-mono-data text-[9px] tracking-[0.16em] text-sidebar-foreground/55 mt-1">TR · DEPREM VE KRİZ İZLEME</div>
          </div>
        </div>
        <div className="px-4 pb-2 font-mono-data text-[9px] tracking-[0.2em] text-sidebar-foreground/40">KOMUTA KONSOLU</div>
        {nav}
        {dedication}
        {status}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden flex items-center justify-between px-3 h-12 bg-sidebar text-sidebar-foreground sticky top-0 z-[1100]">
          <div className="flex items-center gap-2">
            <Mark />
            <div>
              <span className="font-wide font-extrabold text-sm block leading-none">ANADOLU GÖZLEM</span>
              <span className="font-mono-data text-[8px] tracking-[0.16em] text-sidebar-primary">AFAD'A İTHAF EDİLMİŞTİR</span>
            </div>
          </div>
          <button data-testid="button-menu" onClick={() => setOpen((o) => !o)} className="p-2" aria-label="Menüyü aç">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open && (
          <div className="md:hidden bg-sidebar pb-3 sticky top-12 z-[1100]">
            {nav}
            <div className="mt-2">{dedication}</div>
          </div>
        )}
        <div className="bg-[hsl(205_45%_16%)] text-[hsl(40_33%_92%)] px-4 py-1.5 text-[11px] flex items-center justify-between gap-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="h-3.5 w-3.5 text-[hsl(14_86%_54%)] shrink-0" />
            <span className="truncate">
              <strong className="font-semibold text-white">AFAD'a İthafen:</strong> T.C. İçişleri Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı ve tüm arama-kurtarma ekiplerine adanmıştır.
            </span>
          </div>
          <span className="font-mono-data text-[9px] tracking-[0.18em] text-[hsl(14_86%_62%)] shrink-0 hidden sm:inline">ACİL ÇAĞRI: 112</span>
        </div>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
