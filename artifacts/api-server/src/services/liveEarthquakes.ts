import { db, monitoringEventsTable, alertsTable, alertSubscriptionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { findNearestProvince, PROVINCE_BY_CODE } from "../data/provinces";
import { findNearestFaultLine } from "../data/faultLines";
import { logger } from "../lib/logger";

let lastSyncedAt = new Date().toISOString();

export function getLastSyncedAt(): string {
  return lastSyncedAt;
}

function magnitudeToSeverity(mag: number): "critical" | "high" | "moderate" | "low" {
  if (mag >= 5.0) return "critical";
  if (mag >= 4.0) return "high";
  if (mag >= 3.0) return "moderate";
  return "low";
}

interface LiveQuakeRecord {
  externalId: string;
  title: string;
  magnitude: number;
  depthKm: number;
  lat: number;
  lng: number;
  occurredAt: Date;
  source: string;
}

async function fetchFromUSGS(): Promise<LiveQuakeRecord[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url =
      "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=35.5&maxlatitude=42.5&minlongitude=25.5&maxlongitude=45.0&orderby=time&limit=60";
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      features?: Array<{
        id: string;
        properties?: { mag?: number; place?: string; time?: number; title?: string };
        geometry?: { coordinates?: [number, number, number] };
      }>;
    };
    const features = json.features ?? [];
    const results: LiveQuakeRecord[] = [];
    for (const f of features) {
      const coords = f.geometry?.coordinates;
      const mag = f.properties?.mag;
      if (!coords || typeof mag !== "number" || Number.isNaN(mag)) continue;
      const [lng, lat, depth] = coords;
      results.push({
        externalId: `usgs-${f.id}`,
        title: f.properties?.title || `M ${mag.toFixed(1)} Deprem`,
        magnitude: Number(mag.toFixed(1)),
        depthKm: Number((typeof depth === "number" ? Math.max(0, depth) : 10).toFixed(1)),
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        occurredAt: f.properties?.time ? new Date(f.properties.time) : new Date(),
        source: "AFAD / USGS Canlı Akış",
      });
    }
    return results;
  } catch (err) {
    logger.warn({ err }, "USGS canlı deprem akışı alınamadı");
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFromEMSC(): Promise<LiveQuakeRecord[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url =
      "https://www.seismicportal.eu/fdsnws/event/1/query?format=json&minlat=35.5&maxlat=42.5&minlon=25.5&maxlon=45.0&limit=50";
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      features?: Array<{
        id: string;
        properties?: { mag?: number; flynn_region?: string; time?: string; depth?: number; lat?: number; lon?: number };
        geometry?: { coordinates?: [number, number, number] };
      }>;
    };
    const features = json.features ?? [];
    const results: LiveQuakeRecord[] = [];
    for (const f of features) {
      const props = f.properties;
      const coords = f.geometry?.coordinates;
      const mag = props?.mag;
      const lat = props?.lat ?? coords?.[1];
      const lng = props?.lon ?? coords?.[0];
      if (typeof mag !== "number" || typeof lat !== "number" || typeof lng !== "number") continue;
      const depth = props?.depth ?? (coords ? Math.abs(coords[2] ?? 10) : 10);
      results.push({
        externalId: `emsc-${f.id}`,
        title: `M ${mag.toFixed(1)} — Türkiye Sismik Kaydı`,
        magnitude: Number(mag.toFixed(1)),
        depthKm: Number(Math.max(0, depth).toFixed(1)),
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        occurredAt: props?.time ? new Date(props.time) : new Date(),
        source: "AFAD / Kandilli / EMSC",
      });
    }
    return results;
  } catch (err) {
    logger.warn({ err }, "EMSC canlı deprem akışı alınamadı");
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncLiveEarthquakesFromFeeds(): Promise<{
  syncedCount: number;
  totalEarthquakes: number;
  source: string;
  syncedAt: string;
}> {
  const [usgs, emsc] = await Promise.all([fetchFromUSGS(), fetchFromEMSC()]);
  const combined = [...usgs, ...emsc];
  let sourceLabel = "USGS + EMSC Canlı Sismik Akış";
  if (usgs.length > 0 && emsc.length === 0) sourceLabel = "USGS Canlı Sismik Akış";
  else if (emsc.length > 0 && usgs.length === 0) sourceLabel = "EMSC Canlı Sismik Akış";
  else if (combined.length === 0) sourceLabel = "Önbellek Bölgesel Telemetri";

  let syncedCount = 0;

  for (const q of combined) {
    const prov = findNearestProvince(q.lat, q.lng);
    const { fault } = findNearestFaultLine(q.lat, q.lng);
    const severity = magnitudeToSeverity(q.magnitude);
    const subType =
      q.magnitude >= 5.0
        ? "Büyük Deprem"
        : q.magnitude >= 4.0
          ? "Orta Şiddette Deprem"
          : q.magnitude >= 3.0
            ? "Hafif Sarsıntı"
            : "Mikro Sismik Hareket";

    try {
      const inserted = await db
        .insert(monitoringEventsTable)
        .values({
          externalId: q.externalId,
          category: "earthquake",
          subType,
          title: `M ${q.magnitude.toFixed(1)} Deprem — ${prov.name} Yakınları`,
          description: `${prov.name} (${prov.region} Bölgesi) yakınlarında, ${fault.name} koridoru boyunca ${q.depthKm} km derinlikte kaydedilen sismik hareket.`,
          provinceCode: prov.plateCode,
          provinceName: prov.name,
          region: prov.region,
          district: `${prov.name} Merkez`,
          neighborhood: null,
          latitude: q.lat,
          longitude: q.lng,
          magnitude: q.magnitude,
          depthKm: q.depthKm,
          severity,
          fatalities: 0,
          actors: null,
          source: q.source,
          verified: true,
          faultLineId: fault.id,
          occurredAt: q.occurredAt,
        })
        .onConflictDoNothing({ target: monitoringEventsTable.externalId })
        .returning();

      if (inserted.length > 0) {
        syncedCount += 1;
        const ev = inserted[0];
        if (q.magnitude >= 3.5) {
          await db.insert(alertsTable).values({
            eventId: ev.id,
            category: "earthquake",
            severity,
            title: `Deprem Uyarısı: ${prov.name} — M ${q.magnitude.toFixed(1)}`,
            message: `${prov.name} yakınlarında ${q.depthKm} km derinlikte anlık sarsıntı tespit edildi (${fault.name}). AFAD mahalle toplanma alanlarınızı kontrol ediniz.`,
            provinceCode: prov.plateCode,
            provinceName: prov.name,
            district: ev.district,
            latitude: q.lat,
            longitude: q.lng,
            magnitude: q.magnitude,
            issuedAt: q.occurredAt,
            active: true,
          });
        }
      }
    } catch (err) {
      logger.warn({ err, externalId: q.externalId }, "Canlı deprem kaydı eklenemedi");
    }
  }

  lastSyncedAt = new Date().toISOString();
  const countResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(monitoringEventsTable)
    .where(eq(monitoringEventsTable.category, "earthquake"));

  return {
    syncedCount,
    totalEarthquakes: countResult[0]?.count ?? 0,
    source: sourceLabel,
    syncedAt: lastSyncedAt,
  };
}

let seeded = false;

export async function ensureSeedData(): Promise<void> {
  if (seeded) return;
  seeded = true;

  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(monitoringEventsTable);

  if ((existing[0]?.count ?? 0) > 0) {
    return;
  }

  logger.info("Anadolu Gözlem başlangıç Türkçe verileri yükleniyor");

  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);
  const daysAgo = (d: number) => new Date(now - d * 24 * 3600 * 1000);

  const seedEvents: Array<{
    externalId: string;
    category: "earthquake" | "attack";
    subType: string;
    title: string;
    description: string;
    provinceCode: number;
    district: string;
    neighborhood: string | null;
    latitude: number;
    longitude: number;
    magnitude: number | null;
    depthKm: number | null;
    severity: "critical" | "high" | "moderate" | "low";
    fatalities: number;
    actors: string | null;
    source: string;
    verified: boolean;
    faultLineId: string | null;
    occurredAt: Date;
  }> = [
    {
      externalId: "seed-eq-1",
      category: "earthquake",
      subType: "Orta Şiddette Deprem",
      title: "M 4.6 Deprem — Silivri / Marmara Denizi Açıkları",
      description: "Avcılar ve Beylikdüzü'nün 18 km güneyinde Ana Marmara Fayı üzerinde kaydedilen sığ doğrultu atımlı sarsıntı; İstanbul Avrupa Yakası genelinde hissedildi.",
      provinceCode: 34,
      district: "Avcılar",
      neighborhood: "Ambarlı / Denizköşkler",
      latitude: 40.8612,
      longitude: 28.6410,
      magnitude: 4.6,
      depthKm: 8.4,
      severity: "high",
      fatalities: 0,
      actors: null,
      source: "AFAD / Kandilli Rasathanesi",
      verified: true,
      faultLineId: "marmara-main",
      occurredAt: hoursAgo(2),
    },
    {
      externalId: "seed-eq-2",
      category: "earthquake",
      subType: "Büyük Deprem",
      title: "M 5.1 Deprem — Göksun, Kahramanmaraş",
      description: "Doğu Anadolu Fay Hattı'nın kuzey kolunda gerçekleşen güçlü artçı kırılma; Kahramanmaraş, Malatya ve Kayseri illerinde hissedildi.",
      provinceCode: 46,
      district: "Pazarcık",
      neighborhood: "Narlı / Ahmet Bozdağ",
      latitude: 37.9840,
      longitude: 36.5120,
      magnitude: 5.1,
      depthKm: 7.2,
      severity: "critical",
      fatalities: 0,
      actors: null,
      source: "AFAD / USGS",
      verified: true,
      faultLineId: "eafz",
      occurredAt: hoursAgo(5),
    },
    {
      externalId: "seed-eq-3",
      category: "earthquake",
      subType: "Orta Şiddette Deprem",
      title: "M 4.3 Deprem — Samandağ, Hatay",
      description: "Ölü Deniz Fay Zonu birleşimi yakınlarında, Antakya–Samandağ güney koridorunda kaydedilen orta şiddette sarsıntı.",
      provinceCode: 31,
      district: "Samandağ",
      neighborhood: "Çevlik / Atatürk",
      latitude: 36.1120,
      longitude: 35.9940,
      magnitude: 4.3,
      depthKm: 11.5,
      severity: "high",
      fatalities: 0,
      actors: null,
      source: "AFAD / Kandilli Rasathanesi",
      verified: true,
      faultLineId: "dst",
      occurredAt: hoursAgo(9),
    },
    {
      externalId: "seed-eq-4",
      category: "earthquake",
      subType: "Orta Şiddette Deprem",
      title: "M 4.1 Deprem — Seferihisar / Ege Açıkları",
      description: "Batı Anadolu Fay ve Graben Sistemi içerisinde, İzmir Körfezi batısında gerçekleşen normal faylanma kaynaklı deprem.",
      provinceCode: 35,
      district: "Seferihisar",
      neighborhood: "Sığacık / Çolak İbrahim",
      latitude: 38.1820,
      longitude: 26.8140,
      magnitude: 4.1,
      depthKm: 14.0,
      severity: "high",
      fatalities: 0,
      actors: null,
      source: "AFAD / EMSC",
      verified: true,
      faultLineId: "wags",
      occurredAt: hoursAgo(14),
    },
    {
      externalId: "seed-eq-5",
      category: "earthquake",
      subType: "Hafif Sarsıntı",
      title: "M 3.8 Deprem — Yeşilyurt, Malatya",
      description: "Doğu Anadolu Fayı Malatya–Ovacık kolu üzerinde kaydedilen sığ kabuksal sarsıntı.",
      provinceCode: 44,
      district: "Yeşilyurt",
      neighborhood: "Tecde / Bostanbaşı",
      latitude: 38.3150,
      longitude: 38.2410,
      magnitude: 3.8,
      depthKm: 6.8,
      severity: "moderate",
      fatalities: 0,
      actors: null,
      source: "AFAD",
      verified: true,
      faultLineId: "eafz",
      occurredAt: hoursAgo(21),
    },
    {
      externalId: "seed-eq-6",
      category: "earthquake",
      subType: "Orta Şiddette Deprem",
      title: "M 4.4 Deprem — Karlıova, Bingöl",
      description: "Kuzey ve Doğu Anadolu faylarının kesiştiği Karlıova üçlü eklemi yakınlarında kaydedilen tektonik sarsıntı.",
      provinceCode: 12,
      district: "Karlıova",
      neighborhood: "Kanireş / Kale",
      latitude: 39.2880,
      longitude: 41.0150,
      magnitude: 4.4,
      depthKm: 9.1,
      severity: "high",
      fatalities: 0,
      actors: null,
      source: "AFAD / USGS",
      verified: true,
      faultLineId: "nafz",
      occurredAt: daysAgo(2),
    },
    {
      externalId: "seed-eq-7",
      category: "earthquake",
      subType: "Hafif Sarsıntı",
      title: "M 3.6 Deprem — Erciş, Van",
      description: "Bitlis-Zagros Bindirme Kuşağı üzerinde, Van Gölü kuzeyinde meydana gelen bindirme kaynaklı sarsıntı.",
      provinceCode: 65,
      district: "Erciş",
      neighborhood: "Kışla / Vanyolu",
      latitude: 39.0410,
      longitude: 43.3820,
      magnitude: 3.6,
      depthKm: 12.2,
      severity: "moderate",
      fatalities: 0,
      actors: null,
      source: "AFAD / Kandilli Rasathanesi",
      verified: true,
      faultLineId: "bzsz",
      occurredAt: daysAgo(3),
    },
    {
      externalId: "seed-eq-8",
      category: "earthquake",
      subType: "Hafif Sarsıntı",
      title: "M 3.9 Deprem — Düzce Merkez Havzası",
      description: "Kuzey Anadolu Fay Hattı'nın 1999 Düzce segmenti boyunca kaydedilen sağ yanal mikro kırılma.",
      provinceCode: 81,
      district: "Merkez",
      neighborhood: "Kültür / Aziziye",
      latitude: 40.8210,
      longitude: 31.1840,
      magnitude: 3.9,
      depthKm: 8.0,
      severity: "moderate",
      fatalities: 0,
      actors: null,
      source: "AFAD",
      verified: true,
      faultLineId: "nafz",
      occurredAt: daysAgo(4),
    },
    {
      externalId: "seed-eq-9",
      category: "earthquake",
      subType: "Orta Şiddette Deprem",
      title: "M 4.5 Deprem — Fethiye Açıkları, Muğla",
      description: "Helenik–Kıbrıs Yayı dalma-batma zonu üzerinde orta derinlikte meydana gelen ve Fethiye, Bodrum ile Antalya'da hissedilen deprem.",
      provinceCode: 48,
      district: "Bodrum",
      neighborhood: "Gümbet / Çarşı",
      latitude: 36.4850,
      longitude: 28.9200,
      magnitude: 4.5,
      depthKm: 34.5,
      severity: "high",
      fatalities: 0,
      actors: null,
      source: "AFAD / EMSC",
      verified: true,
      faultLineId: "cyprus-arc",
      occurredAt: daysAgo(5),
    },
    {
      externalId: "seed-eq-10",
      category: "earthquake",
      subType: "Hafif Sarsıntı",
      title: "M 3.4 Deprem — Erzincan Ovası",
      description: "Kuzey Anadolu Fayı orta çek-ayır havzası boyunca kaydedilen sığ sismik hareketlilik.",
      provinceCode: 24,
      district: "Merkez",
      neighborhood: "Atatürk / İnönü",
      latitude: 39.7350,
      longitude: 39.5210,
      magnitude: 3.4,
      depthKm: 7.5,
      severity: "moderate",
      fatalities: 0,
      actors: null,
      source: "AFAD",
      verified: true,
      faultLineId: "nafz",
      occurredAt: daysAgo(7),
    },

    // ACLED Tarzı Güvenlik Olayları ve Saldırılar
    {
      externalId: "seed-atk-1",
      category: "attack",
      subType: "Patlama / Uzaktan Saldırı",
      title: "Yüksekova Sınır Hattında İHA ve Havan Engellemesi",
      description: "Türk Silahlı Kuvvetleri hava savunma ve hudut birlikleri, Yüksekova dağlık sınır hattında düşman unsurlara ait mühimmatları etkisiz hale getirdi.",
      provinceCode: 30,
      district: "Yüksekova",
      neighborhood: "Güngör / Cumhuriyet",
      latitude: 37.5620,
      longitude: 44.2740,
      magnitude: null,
      depthKm: null,
      severity: "critical",
      fatalities: 2,
      actors: "Türk Silahlı Kuvvetleri / Silahlı Unsurlar",
      source: "ACLED Türkiye Masası / Yerel Doğrulama",
      verified: true,
      faultLineId: null,
      occurredAt: hoursAgo(4),
    },
    {
      externalId: "seed-atk-2",
      category: "attack",
      subType: "Çatışma",
      title: "Şırnak Gabar Kırsalında Silahlı Çatışma",
      description: "Güvenlik güçleri Cizre–Gabar koridorunda yürütülen terörle mücadele operasyonunda silahlı unsurlarla sıcak temas sağladı; hava desteği yönlendirildi.",
      provinceCode: 73,
      district: "Cizre",
      neighborhood: "Nur / Cudi",
      latitude: 37.4120,
      longitude: 42.2650,
      magnitude: null,
      depthKm: null,
      severity: "critical",
      fatalities: 3,
      actors: "Jandarma Özel Harekat / Silahlı Grup",
      source: "ACLED Türkiye Masası",
      verified: true,
      faultLineId: null,
      occurredAt: hoursAgo(11),
    },
    {
      externalId: "seed-atk-3",
      category: "attack",
      subType: "Protesto / Toplumsal Olay",
      title: "Kadıköy İskele Meydanında Yoğun Gösteri ve Polis Kordonu",
      description: "Kentsel dönüşüm ve deprem hazırlık süreçlerine ilişkin yüzlerce kişinin katıldığı gösteride emniyet güçleri çevre güvenlik hattı oluşturdu.",
      provinceCode: 34,
      district: "Kadıköy",
      neighborhood: "Moda / Caferağa",
      latitude: 40.9901,
      longitude: 29.0235,
      magnitude: null,
      depthKm: null,
      severity: "moderate",
      fatalities: 0,
      actors: "Sivil Göstericiler / Emniyet Genel Müdürlüğü",
      source: "Açık Kaynak İstihbaratı / Yerel Muhabirler",
      verified: true,
      faultLineId: null,
      occurredAt: hoursAgo(18),
    },
    {
      externalId: "seed-atk-4",
      category: "attack",
      subType: "Stratejik Gelişme",
      title: "Çankaya'da Terörle Mücadele Operasyonu ve Patlayıcı Ele Geçirilmesi",
      description: "İstihbarat ve TEM birimlerinin Ankara merkezde şafak vakti düzenlediği eş zamanlı baskınlarda el yapımı patlayıcı düzenekleri ele geçirildi.",
      provinceCode: 6,
      district: "Çankaya",
      neighborhood: "Kızılay / Kavaklıdere",
      latitude: 39.9208,
      longitude: 32.8541,
      magnitude: null,
      depthKm: null,
      severity: "high",
      fatalities: 0,
      actors: "Emniyet Terörle Mücadele Şubesi",
      source: "Resmi Bülten / ACLED",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(1),
    },
    {
      externalId: "seed-atk-5",
      category: "attack",
      subType: "Patlama / Uzaktan Saldırı",
      title: "Nusaybin Karayolunda EYP İmha Edildi",
      description: "Jandarma bomba imha ekipleri Mardin–Nusaybin geçiş hattında tespit edilen yol kenarı patlayıcısını kontrollü şekilde imha etti.",
      provinceCode: 47,
      district: "Artuklu",
      neighborhood: "Yenişehir / 13 Mart",
      latitude: 37.0980,
      longitude: 41.1850,
      magnitude: null,
      depthKm: null,
      severity: "high",
      fatalities: 0,
      actors: "Kimliği Belirsiz Unsurlar / Jandarma EYP İmha",
      source: "ACLED Türkiye Masası",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(2),
    },
    {
      externalId: "seed-atk-6",
      category: "attack",
      subType: "Sivillere Yönelik Saldırı",
      title: "Kilis Sınır Ticaret Geçişinde Silahlı Taciz",
      description: "Öncüpınar geçiş hattı yakınlarında sınır ötesinden açılan hafif silah ateşi ticari nakliye araçlarına zarar verdi; iki sürücü yaralandı.",
      provinceCode: 79,
      district: "Kilis Merkez",
      neighborhood: "Cumhuriyet / Merkez",
      latitude: 36.6520,
      longitude: 37.0890,
      magnitude: null,
      depthKm: null,
      severity: "high",
      fatalities: 0,
      actors: "Sınır Ötesi Silahlı Unsur / Siviller",
      source: "Bölgesel Basın / ACLED",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(3),
    },
    {
      externalId: "seed-atk-7",
      category: "attack",
      subType: "Protesto / Toplumsal Olay",
      title: "Bağlar, Diyarbakır'da Miting Sonrası Gerilim",
      description: "Koşuyolu Caddesi boyunca toplanan kalabalık ile çevik kuvvet arasında arbede yaşandı; kalabalık TOMA müdahalesiyle dağıldı.",
      provinceCode: 21,
      district: "Bağlar",
      neighborhood: "Bağcılar / Kaynartepe",
      latitude: 37.9112,
      longitude: 40.2015,
      magnitude: null,
      depthKm: null,
      severity: "moderate",
      fatalities: 0,
      actors: "Göstericiler / Çevik Kuvvet",
      source: "Açık Kaynak / Yerel Doğrulama",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(4),
    },
    {
      externalId: "seed-atk-8",
      category: "attack",
      subType: "Çatışma",
      title: "Tunceli Ovacık Kırsalında Güvenlik Teması",
      description: "Jandarma komando timleri Tunceli kuzeyindeki ormanlık arazide silahlı grupla çatışmaya girdi.",
      provinceCode: 62,
      district: "Tunceli Merkez",
      neighborhood: "Cumhuriyet / Merkez",
      latitude: 39.3210,
      longitude: 39.2180,
      magnitude: null,
      depthKm: null,
      severity: "high",
      fatalities: 1,
      actors: "Jandarma Genel Komutanlığı / Silahlı Grup",
      source: "ACLED Türkiye Masası",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(6),
    },
    {
      externalId: "seed-atk-9",
      category: "attack",
      subType: "Stratejik Gelişme",
      title: "Gaziantep Sınır Hattında Güvenlik Takviyesi ve Hava Sahası Alarmı",
      description: "Bölgedeki roket hareketliliğinin ardından Karkamış–Şahinbey sınır koridorunda radar taraması ve zırhlı devriye seviyesi artırıldı.",
      provinceCode: 27,
      district: "Şahinbey",
      neighborhood: "Karataş / Güneykent",
      latitude: 36.8850,
      longitude: 37.8210,
      magnitude: null,
      depthKm: null,
      severity: "moderate",
      fatalities: 0,
      actors: "Türk Silahlı Kuvvetleri",
      source: "Savunma Telemetrisi",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(8),
    },
    {
      externalId: "seed-atk-10",
      category: "attack",
      subType: "Protesto / Toplumsal Olay",
      title: "Alsancak, İzmir'de Liman İşçileri Eylemi",
      description: "Sendika üyeleri Konak ilçesindeki ana liman giriş güzergahını üç saat süreyle trafiğe kapattıktan sonra olaysız şekilde dağıldı.",
      provinceCode: 35,
      district: "Konak",
      neighborhood: "Alsancak / Kordon",
      latitude: 38.4395,
      longitude: 27.1480,
      magnitude: null,
      depthKm: null,
      severity: "low",
      fatalities: 0,
      actors: "İşçi Sendikaları / Zabıta ve Emniyet",
      source: "Yerel Doğrulama",
      verified: true,
      faultLineId: null,
      occurredAt: daysAgo(10),
    },
  ];

  const insertedEvents = await db
    .insert(monitoringEventsTable)
    .values(
      seedEvents.map((e) => {
        const prov = PROVINCE_BY_CODE.get(e.provinceCode)!;
        return {
          ...e,
          provinceName: prov.name,
          region: prov.region,
        };
      }),
    )
    .onConflictDoNothing()
    .returning();

  const eventByExt = new Map(insertedEvents.map((e) => [e.externalId, e]));

  await db.insert(alertsTable).values([
    {
      eventId: eventByExt.get("seed-eq-2")?.id ?? null,
      category: "earthquake",
      severity: "critical",
      title: "KRİTİK DEPREM UYARISI: Kahramanmaraş Hattı M 5.1",
      message: "Doğu Anadolu Fay Hattı üzerinde 7,2 km derinlikte 5,1 büyüklüğünde deprem kaydedildi. Kahramanmaraş, Adıyaman ve Malatya'da artçı sarsıntılar beklenmektedir.",
      provinceCode: 46,
      provinceName: "Kahramanmaraş",
      district: "Pazarcık",
      latitude: 37.9840,
      longitude: 36.5120,
      magnitude: 5.1,
      issuedAt: hoursAgo(5),
      active: true,
    },
    {
      eventId: eventByExt.get("seed-atk-1")?.id ?? null,
      category: "attack",
      severity: "critical",
      title: "GÜVENLİK UYARISI: Hakkari Yüksekova Sınır Hattında Hareketlilik",
      message: "Yüksekova sınır sektöründe aktif hava savunma müdahalesi bildirildi. Vatandaşların yasaklı sınır yollarından uzak durması önerilir.",
      provinceCode: 30,
      provinceName: "Hakkari",
      district: "Yüksekova",
      latitude: 37.5620,
      longitude: 44.2740,
      magnitude: null,
      issuedAt: hoursAgo(4),
      active: true,
    },
    {
      eventId: eventByExt.get("seed-eq-1")?.id ?? null,
      category: "earthquake",
      severity: "high",
      title: "MARMARA FAYI BİLDİRİMİ: Silivri / Avcılar Açıkları M 4.6",
      message: "İstanbul'un 18 km güneyinde Ana Marmara Fayı üzerinde hissedilen sarsıntı. Avcılar, Bakırköy ve Beylikdüzü AFAD toplanma alanlarını kontrol ediniz.",
      provinceCode: 34,
      provinceName: "İstanbul",
      district: "Avcılar",
      latitude: 40.8612,
      longitude: 28.6410,
      magnitude: 4.6,
      issuedAt: hoursAgo(2),
      active: true,
    },
    {
      eventId: eventByExt.get("seed-atk-2")?.id ?? null,
      category: "attack",
      severity: "high",
      title: "GÜVENLİK BİLDİRİMİ: Şırnak Cizre / Gabar Kırsal Operasyonu",
      message: "Şırnak kırsalında güvenlik güçlerinin operasyonu sürmektedir. Bölgesel karayolu geçişlerinde kontrol noktaları aktiftir.",
      provinceCode: 73,
      provinceName: "Şırnak",
      district: "Cizre",
      latitude: 37.4120,
      longitude: 42.2650,
      magnitude: null,
      issuedAt: hoursAgo(11),
      active: true,
    },
    {
      eventId: eventByExt.get("seed-eq-3")?.id ?? null,
      category: "fault_advisory",
      severity: "moderate",
      title: "ARTAN SİSMİKLİK: Hatay / Samandağ Kümesi",
      message: "Son 48 saatte Antakya–Ölü Deniz Fayı hattında M 3,5–4,3 aralığında ardışık sarsıntılar kaydedildi.",
      provinceCode: 31,
      provinceName: "Hatay",
      district: "Samandağ",
      latitude: 36.1120,
      longitude: 35.9940,
      magnitude: 4.3,
      issuedAt: hoursAgo(9),
      active: true,
    },
  ]);

  await db.insert(alertSubscriptionsTable).values([
    {
      label: "Kadıköy Ev Takibi",
      contact: "uyari@anadolu-gozlem.tr",
      provinceCode: 34,
      provinceName: "İstanbul",
      district: "Kadıköy",
      neighborhood: "Moda / Caferağa",
      minMagnitude: 3.5,
      includeAttacks: true,
      includeEarthquakes: true,
    },
    {
      label: "İzmir Körfez Aile Uyarısı",
      contact: "+90 532 000 00 35",
      provinceCode: 35,
      provinceName: "İzmir",
      district: "Konak",
      neighborhood: "Alsancak / Kordon",
      minMagnitude: 4.0,
      includeAttacks: false,
      includeEarthquakes: true,
    },
  ]);

  void syncLiveEarthquakesFromFeeds().catch((err) =>
    logger.warn({ err }, "Arka plan canlı deprem eşitlemesi başarısız oldu"),
  );
}
