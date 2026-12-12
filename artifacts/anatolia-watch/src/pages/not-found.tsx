import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-[80dvh] grid place-items-center p-6 grid-lines">
      <div className="text-center max-w-sm">
        <div className="font-mono-data text-[10px] tracking-[0.25em] text-accent">HATA 404 · KONUM BULUNAMADI</div>
        <h1 className="font-wide font-extrabold text-5xl tracking-tight mt-2">Harita Dışı</h1>
        <p className="text-sm text-muted-foreground mt-3">Aradığınız koordinat gözlem ağının kapsama alanı dışında.</p>
        <Link href="/" data-testid="link-home" className="inline-block mt-5 h-9 leading-9 px-4 bg-foreground text-background text-[13px] font-semibold rounded-sm hover:bg-accent transition-colors">Operasyon haritasına dön</Link>
      </div>
    </div>
  );
}
