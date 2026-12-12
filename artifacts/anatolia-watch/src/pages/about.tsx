import { Link } from "wouter";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Cpu,
  Database,
  FlaskConical,
  Globe2,
  Layers,
  Map as MapIcon,
  MapPinned,
  Radar,
  Shield,
  Terminal,
} from "lucide-react";

const PIPELINE = [
  {
    step: "01",
    tag: "CANLI VERİ TOPLAMA",
    title: "USGS ve EMSC Anlık Sismik Akış",
    body: "Türkiye coğrafi sınırları içindeki depremler USGS ve EMSC açık sismik ağlarından gerçek zamanlı çekilir; benzersiz olay kimlikleriyle tekilleştirilerek PostgreSQL veritabanına işlenir.",
    icon: Radar,
  },
  {
    step: "02",
    tag: "COĞRAFİ EŞLEŞTİRME",
    title: "81 İl, 9 Fay Hattı ve Mesafe Analizi",
    body: "Haversine küresel mesafe ve çoklu çizgi (polyline) segment hesaplamalarıyla her ölçüm en yakın ile, aktif fay segmentine ve kayıtlı mahallelere kilometre hassasiyetinde bağlanır.",
    icon: Globe2,
  },
  {
    step: "03",
    tag: "RİSK VE SINIFLANDIRMA",
    title: "Şiddet Skorlama ve ACLED Kodlama",
    body: "Deprem büyüklüğü, odak derinliği ve zemin sınıfı ile ACLED metodolojisine göre kodlanan güvenlik olayları kritik, yüksek, orta ve düşük şiddet düzeylerine ayrılır.",
    icon: Layers,
  },
  {
    step: "04",
    tag: "KOMUTA VE BİLDİRİM",
    title: "Harita, İstihbarat ve Uyarı Merkezi",
    body: "Tüm veriler etkileşimli operasyon haritası, 30 günlük ısı haritaları, analitik grafikler ve il/ilçe/mahalle bazlı kişisel uyarı abonelikleri üzerinden anlık sunulur.",
    icon: Bell,
  },
];

const MODULES = [
  {
    href: "/",
    code: "HRT",
    title: "Operasyon Haritası",
    icon: MapIcon,
    summary:
      "Türkiye genelindeki tüm aktif fay hatlarını, sismik/saldırı/birleşik ısı haritalarını ve son 30 günün canlı olaylarını tek komuta ekranında birleştirir.",
    bullets: [
      "9 aktif tektonik fay hattı katmanı ve gerilim endeksi pencereleri",
      "Sismik, Saldırı ve Birleşik modlarda yoğunluk ısı haritası",
      "Haritada herhangi bir noktaya tıklayarak 25 km yerel bölge ve mahalle sorgusu",
    ],
  },
  {
    href: "/cities",
    code: "İLR",
    title: "81 İl Rehberi",
    icon: Building2,
    summary:
      "01 Adana'dan 81 Düzce'ye kadar tüm illerin deprem tehlike derecesini, nüfus bilgisini, bağlı fay hatlarını ve 30 günlük olay yoğunluğunu listeler.",
    bullets: [
      "7 coğrafi bölgeye ve risk düzeyine göre anlık filtreleme",
      "Her il için özel komuta detay sayfası ve ilçe dağılımı",
      "İl bazlı en yakın aktif fay hatları ve son ölçümler",
    ],
  },
  {
    href: "/neighborhoods",
    code: "MHL",
    title: "Mahalle ve Bölgeler",
    icon: MapPinned,
    summary:
      "163 takip edilen mahalle için yerel zemin sınıfı, aktif fay hattına kuş uçuşu mesafe ve yakın çevre olay geçmişini sunar.",
    bullets: [
      "Zemin sınıfı (ZA–ZE) ve yerel sismik risk etiketleri",
      "En yakın fay segmentine kilometre cinsinden mesafe hesabı",
      "İl ve anahtar kelime ile hızlı mahalle araması",
    ],
  },
  {
    href: "/events",
    code: "OLY",
    title: "Olay Kayıtları",
    icon: Activity,
    summary:
      "Deprem ölçümleri ile ACLED kodlu güvenlik olaylarını tek doğrulanmış kayıt defterinde büyüklük, şiddet, kategori ve il bazında sorgulamanızı sağlar.",
    bullets: [
      "Deprem ve güvenlik olayları arasında tek tıkla geçiş",
      "Minimum büyüklük, zaman aralığı ve il bazlı filtreleme",
      "Her satır için odak derinliği, koordinat ve kaynak içeren teknik detay çekmecesi",
    ],
  },
  {
    href: "/alerts",
    code: "UYR",
    title: "Uyarı Merkezi ve Abonelikler",
    icon: Bell,
    summary:
      "Kritik ve yüksek öncelikli afet/güvenlik uyarılarını listeler; kullanıcıların kendi il, ilçe, mahalle ve büyüklük eşiklerine göre abonelik oluşturmasını sağlar.",
    bullets: [
      "Şiddet düzeyine göre sıralı canlı aktif uyarı panosu",
      "İl, ilçe, mahalle ve minimum deprem büyüklüğü (M) eşiği belirleme",
      "Deprem ve güvenlik bildirimi tercihlerini bağımsız yönetme",
    ],
  },
  {
    href: "/analytics",
    code: "ANL",
    title: "Analiz ve İstihbarat",
    icon: BarChart3,
    summary:
      "Son 30 günün sismik ve güvenlik hareketliliğini zaman serileri, bölgesel karşılaştırmalar, büyüklük histogramı ve fay gerilim grafikleriyle görselleştirir.",
    bullets: [
      "Günlük deprem ve güvenlik olayı eğilim grafikleri",
      "7 coğrafi bölgenin karşılaştırmalı aktivite dağılımı",
      "Büyüklük sınıflarına göre sismik enerji ve frekans analizi",
    ],
  },
];

const TEAM = [
  {
    name: "Semih Tut",
    role: "Araştırma ve Geliştirme (Ar-Ge)",
    badge: "AR-GE",
    icon: FlaskConical,
    description:
      "Platformun bilimsel ve metodolojik temelini oluşturan araştırma ve geliştirme çalışmalarını yürütmüştür. Türkiye aktif fay hatları modeli, bölgesel deprem tehlike sınıflandırması, mahalle zemin parametreleri ve ACLED uyumlu kriz kategorizasyonu Ar-Ge kapsamında kurgulanmıştır.",
    focus: [
      "Türkiye aktif fay sistemleri ve sismik risk metodolojisi",
      "81 il ve mahalle düzeyinde zemin sınıfı veri araştırması",
      "ACLED tabanlı güvenlik ve kriz olay sınıflandırma çerçevesi",
      "Veri doğrulama, saha gereksinimleri ve afet izleme kurgusu",
    ],
  },
  {
    name: "Melis Akalin",
    handle: "@momomelis",
    role: "Proje Yöneticisi ve Geliştirici",
    badge: "PROJE YÖNETİMİ · GELİŞTİRME",
    icon: Terminal,
    description:
      "Projenin ürün vizyonunu, planlamasını ve uçtan uca yazılım geliştirme süreçlerini yönetmiştir. Gerçek zamanlı sismik veri boru hattı, PostgreSQL veritabanı mimarisi, OpenAPI sözleşmesi, etkileşimli Leaflet operasyon haritası ve tüm Türkçe kullanıcı arayüzü bu kapsamda hayata geçirilmiştir.",
    focus: [
      "Proje yönetimi, kapsam planlaması ve ürün tasarımı",
      "Tam yığın mimari (React 19, Express 5, TypeScript, PostgreSQL)",
      "USGS/EMSC canlı veri eşitleme ve coğrafi sorgu API'leri",
      "Harita görselleştirme, uyarı abonelik sistemi ve arayüz mühendisliği",
    ],
  },
];

const STACK = [
  {
    label: "VERİ KAYNAKLARI",
    value: "USGS · EMSC · ACLED · Esri",
    detail: "Açık sismik ağlar, olay kodlama modeli ve filigransız harita katmanları",
    icon: Radar,
  },
  {
    label: "COĞRAFİ KAPSAM",
    value: "81 İl · 9 Fay · 163 Mahalle",
    detail: "7 coğrafi bölge, aktif fay poligonları ve zemin sınıfı veri tabanı",
    icon: Globe2,
  },
  {
    label: "YAZILIM ALTYAPISI",
    value: "React 19 · Express 5 · Leaflet",
    detail: "Vite 7, Tailwind CSS v4, TanStack Query ve Recharts görselleştirme",
    icon: Cpu,
  },
  {
    label: "VERİTABANI VE SÖZLEŞME",
    value: "PostgreSQL · Drizzle · OpenAPI",
    detail: "Uçtan uca tip güvenli OpenAPI 3.1 + Zod + Orval kod üretimi",
    icon: Database,
  },
];

export default function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-8">
      {/* Üst Başlık ve Misyon */}
      <section className="bg-sidebar text-sidebar-foreground rounded-sm border border-sidebar-border p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 font-mono-data text-[10px] uppercase tracking-[0.2em] text-sidebar-primary">
          <Shield className="h-3.5 w-3.5" />
          <span>PLATFORM REHBERİ · SİSTEM MİMARİSİ · PROJE EKİBİ</span>
        </div>
        <h1 className="mt-3 font-wide font-extrabold text-2xl md:text-3xl tracking-tight text-sidebar-accent-foreground">
          Anadolu Gözlem Nedir ve Nasıl Çalışır?
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-sidebar-foreground/85 max-w-3xl">
          <strong className="text-white font-semibold">Anadolu Gözlem</strong>, Türkiye’nin 81 ilindeki sismik hareketliliği,
          9 ana aktif tektonik fay hattındaki gerilim durumunu ve ACLED metodolojisiyle kodlanan güvenlik olaylarını tek bir
          gerçek zamanlı komuta konsolunda birleştiren açık veri tabanlı afet ve kriz izleme platformudur.
        </p>

        <div className="mt-5 p-4 rounded-sm border border-[hsl(14_86%_54%/0.45)] bg-[hsl(14_86%_54%/0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Shield className="h-4 w-4 text-sidebar-primary shrink-0 mt-0.5" />
            <p className="text-[12.5px] leading-relaxed text-sidebar-foreground/95">
              <strong className="text-white font-semibold">AFAD’a İthafen:</strong> Bu platform, T.C. İçişleri Bakanlığı
              Afet ve Acil Durum Yönetimi Başkanlığı (<strong className="text-white">AFAD</strong>) ile sahada görev yapan
              tüm arama-kurtarma kahramanlarına ithaf edilmiştir.
            </p>
          </div>
          <span className="font-mono-data text-[11px] tracking-[0.18em] text-sidebar-primary font-semibold shrink-0">
            ACİL ÇAĞRI: 112
          </span>
        </div>
      </section>

      {/* Proje Ekibi ve Sorumluluklar */}
      <section aria-labelledby="team-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5">
          <div>
            <div className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-accent">PROJE EKİBİ</div>
            <h2 id="team-heading" className="font-wide font-bold text-xl tracking-tight">
              Araştırma, Geliştirme ve Proje Yönetimi
            </h2>
          </div>
          <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">
            AR-GE · MİMARİ · YAZILIM
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {TEAM.map((member) => (
            <div
              key={member.name}
              data-testid={`card-team-${member.badge.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="bg-card border border-card-border rounded-sm p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-sm bg-sidebar text-sidebar-primary grid place-items-center shrink-0">
                      <member.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-wide font-bold text-[17px] leading-tight">{member.name}</h3>
                        {member.handle && (
                          <span className="font-mono-data text-[11px] text-muted-foreground">{member.handle}</span>
                        )}
                      </div>
                      <div className="text-[12px] text-accent font-medium mt-0.5">{member.role}</div>
                    </div>
                  </div>
                  <span className="font-mono-data text-[9px] tracking-[0.16em] px-2 py-1 rounded-sm bg-secondary text-foreground shrink-0">
                    {member.badge}
                  </span>
                </div>

                <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{member.description}</p>
              </div>

              <div className="border-t border-dashed border-border pt-3">
                <div className="font-mono-data text-[9px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
                  SORUMLULUK ALANLARI
                </div>
                <ul className="space-y-1.5 text-[12.5px]">
                  {member.focus.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sistem Veri Akışı */}
      <section aria-labelledby="pipeline-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5">
          <div>
            <div className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-accent">VERİ BORU HATTI</div>
            <h2 id="pipeline-heading" className="font-wide font-bold text-xl tracking-tight">
              Sistem Nasıl Çalışır?
            </h2>
          </div>
          <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">
            4 AŞAMALI GERÇEK ZAMANLI AKIŞ
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PIPELINE.map((p) => (
            <div key={p.step} className="bg-card border border-card-border rounded-sm p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-data text-[11px] font-bold text-accent tracking-widest">ADIM {p.step}</span>
                <p.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="font-mono-data text-[9px] tracking-[0.16em] text-muted-foreground uppercase">{p.tag}</div>
              <h3 className="font-semibold text-[14px] leading-snug">{p.title}</h3>
              <p className="text-[12.5px] leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tüm Modüller ve İşlevler */}
      <section aria-labelledby="modules-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5">
          <div>
            <div className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-accent">MODÜL REHBERİ</div>
            <h2 id="modules-heading" className="font-wide font-bold text-xl tracking-tight">
              Web Sitesinin Tüm İşlevleri
            </h2>
          </div>
          <span className="font-mono-data text-[10px] uppercase tracking-widest text-muted-foreground">
            6 ANA KOMUTA MODÜLÜ
          </span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => (
            <div
              key={m.href}
              className="bg-card border border-card-border rounded-sm p-4 flex flex-col justify-between gap-3 hover:border-accent/70 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 rounded-sm bg-secondary grid place-items-center text-foreground">
                      <m.icon className="h-4 w-4" />
                    </span>
                    <h3 className="font-semibold text-[14.5px]">{m.title}</h3>
                  </div>
                  <span className="font-mono-data text-[9px] tracking-widest px-1.5 py-0.5 rounded-sm bg-secondary text-muted-foreground">
                    {m.code}
                  </span>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-foreground">{m.summary}</p>
                <ul className="mt-3 space-y-1.5 text-[12px]">
                  {m.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="h-1 w-1 rounded-full bg-accent mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={m.href}
                data-testid={`link-module-${m.code.toLowerCase()}`}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primary hover:text-accent pt-2 border-t border-dashed border-border"
              >
                Modülü aç <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Teknik Altyapı ve Veri Kaynakları */}
      <section aria-labelledby="stack-heading" className="space-y-4 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5">
          <div>
            <div className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-accent">TEKNİK ÖZET</div>
            <h2 id="stack-heading" className="font-wide font-bold text-xl tracking-tight">
              Veri Kaynakları ve Teknoloji Yığını
            </h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {STACK.map((s) => (
            <div key={s.label} className="bg-card border border-card-border rounded-sm p-4 space-y-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="font-mono-data text-[9px] tracking-[0.16em] uppercase">{s.label}</span>
                <s.icon className="h-3.5 w-3.5" />
              </div>
              <div className="font-semibold text-[13.5px]">{s.value}</div>
              <p className="text-[12px] leading-snug text-muted-foreground">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
