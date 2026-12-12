import { haversineKm } from "./provinces";

export interface FaultLineDef {
  id: string;
  name: string;
  turkishName: string;
  faultType: string;
  lengthKm: number;
  slipRateMmYr: number;
  maxHistoricalMagnitude: number;
  stressLevel: "critical" | "high" | "moderate" | "low";
  description: string;
  affectedProvinces: string[];
  /** GeoJSON-order [lng, lat] pairs */
  coordinates: [number, number][];
}

export const TURKEY_FAULT_LINES: FaultLineDef[] = [
  {
    id: "nafz",
    name: "Kuzey Anadolu Fay Hattı",
    turkishName: "KAF · Sağ Yanal Doğrultu Atımlı Ana Hat",
    faultType: "Sağ yanal doğrultu atımlı",
    lengthKm: 1500,
    slipRateMmYr: 24.0,
    maxHistoricalMagnitude: 7.9,
    stressLevel: "critical",
    description:
      "Anadolu ve Avrasya levhaları arasındaki ana sağ yanal doğrultu atımlı sınır; 1939 Erzincan ve 1999 İzmit/Düzce depremlerinin kaynağıdır.",
    affectedProvinces: [
      "Çanakkale",
      "Tekirdağ",
      "İstanbul",
      "Kocaeli",
      "Sakarya",
      "Düzce",
      "Bolu",
      "Çankırı",
      "Amasya",
      "Tokat",
      "Erzincan",
      "Bingöl",
    ],
    coordinates: [
      [26.15, 40.55],
      [27.25, 40.78],
      [28.10, 40.85],
      [29.10, 40.78],
      [29.95, 40.72],
      [30.55, 40.70],
      [31.18, 40.78],
      [31.90, 40.72],
      [33.10, 40.82],
      [34.30, 41.00],
      [35.40, 40.92],
      [36.50, 40.55],
      [37.60, 40.25],
      [38.80, 39.95],
      [39.55, 39.72],
      [40.45, 39.35],
      [41.05, 39.20],
    ],
  },
  {
    id: "marmara-main",
    name: "Ana Marmara Fayı (İstanbul Segmenti)",
    turkishName: "Marmara Denizi Sismik Boşluğu",
    faultType: "Denizaltı doğrultu atımlı",
    lengthKm: 160,
    slipRateMmYr: 22.5,
    maxHistoricalMagnitude: 7.6,
    stressLevel: "critical",
    description:
      "İstanbul'un yoğun nüfuslu Avrupa ve Anadolu kıyı şeridinin 15–20 km güneyinden geçen, yüksek gerilim biriktirmiş denizaltı sismik boşluğu.",
    affectedProvinces: ["İstanbul", "Tekirdağ", "Yalova", "Kocaeli", "Bursa"],
    coordinates: [
      [27.30, 40.76],
      [27.85, 40.84],
      [28.35, 40.88],
      [28.80, 40.87],
      [29.15, 40.80],
      [29.45, 40.74],
    ],
  },
  {
    id: "eafz",
    name: "Doğu Anadolu Fay Hattı",
    turkishName: "DAF · Sol Yanal Doğrultu Atımlı Hat",
    faultType: "Sol yanal doğrultu atımlı",
    lengthKm: 580,
    slipRateMmYr: 10.5,
    maxHistoricalMagnitude: 7.8,
    stressLevel: "critical",
    description:
      "Anadolu ve Arap levhaları arasındaki ana sol yanal doğrultu atımlı sınır; 6 Şubat 2023 Kahramanmaraş–Hatay depremlerinin kaynağıdır.",
    affectedProvinces: [
      "Hatay",
      "Osmaniye",
      "Gaziantep",
      "Kahramanmaraş",
      "Adıyaman",
      "Malatya",
      "Elazığ",
      "Bingöl",
    ],
    coordinates: [
      [36.05, 36.12],
      [36.35, 36.58],
      [36.75, 37.10],
      [37.10, 37.55],
      [37.85, 37.90],
      [38.45, 38.28],
      [39.20, 38.58],
      [39.95, 38.88],
      [40.65, 39.10],
      [41.05, 39.20],
    ],
  },
  {
    id: "wags",
    name: "Batı Anadolu Fay ve Graben Sistemi",
    turkishName: "Gediz, Büyük ve Küçük Menderes Grabenleri",
    faultType: "Genişlemeli normal faylanma",
    lengthKm: 420,
    slipRateMmYr: 15.0,
    maxHistoricalMagnitude: 7.0,
    stressLevel: "high",
    description:
      "Ege Bölgesi boyunca Gediz, Büyük Menderes ve Küçük Menderes havzalarını kapsayan aktif kuzey-güney yönlü genişlemeli horst-graben ağı.",
    affectedProvinces: ["İzmir", "Manisa", "Aydın", "Denizli", "Muğla", "Balıkesir", "Afyonkarahisar"],
    coordinates: [
      [26.75, 38.35],
      [27.20, 38.45],
      [27.85, 38.52],
      [28.50, 38.35],
      [29.10, 37.88],
      [28.20, 37.82],
      [27.40, 37.78],
      [26.95, 37.72],
    ],
  },
  {
    id: "bzsz",
    name: "Bitlis-Zagros Bindirme Kuşağı",
    turkishName: "Doğu ve Güneydoğu Kıtasal Çarpışma Zonu",
    faultType: "Bindirme ve kıtasal çarpışma",
    lengthKm: 520,
    slipRateMmYr: 14.0,
    maxHistoricalMagnitude: 7.2,
    stressLevel: "high",
    description:
      "Arap ve Avrasya levhalarının yakınlaşmasını belirleyen, Doğu ve Güneydoğu Anadolu boyunca uzanan aktif bindirme kuşağı.",
    affectedProvinces: ["Van", "Bitlis", "Siirt", "Şırnak", "Hakkari", "Diyarbakır", "Batman", "Muş"],
    coordinates: [
      [39.60, 38.25],
      [40.40, 38.30],
      [41.20, 38.22],
      [42.05, 38.18],
      [42.85, 38.05],
      [43.45, 38.45],
      [43.95, 37.60],
      [44.45, 37.35],
    ],
  },
  {
    id: "dst",
    name: "Ölü Deniz Fay Zonu (Kuzey Kolu)",
    turkishName: "Amik Havzası — Maraş Üçlü Eklemi",
    faultType: "Sol yanal doğrultu atımlı",
    lengthKm: 240,
    slipRateMmYr: 5.5,
    maxHistoricalMagnitude: 7.2,
    stressLevel: "high",
    description:
      "Ölü Deniz Dönüşüm Fayı'nın Amik Ovası üzerinden Türkiye'ye girerek Kahramanmaraş üçlü eklemine uzanan kuzey segmenti.",
    affectedProvinces: ["Hatay", "Kilis", "Gaziantep", "Kahramanmaraş"],
    coordinates: [
      [36.18, 35.85],
      [36.32, 36.25],
      [36.55, 36.68],
      [36.82, 37.05],
      [37.02, 37.45],
    ],
  },
  {
    id: "tuz-golu",
    name: "Tuz Gölü Fay Zonu",
    turkishName: "Orta Anadolu Levha İçi Fayı",
    faultType: "Sağ yanal eğim atımlı normal",
    lengthKm: 200,
    slipRateMmYr: 1.5,
    maxHistoricalMagnitude: 6.4,
    stressLevel: "moderate",
    description:
      "Tuz Gölü'nün doğu kenarı boyunca Aksaray, Niğde ve Konya hattında uzanan önemli levha içi fay zonu.",
    affectedProvinces: ["Aksaray", "Niğde", "Konya", "Kırşehir", "Ankara"],
    coordinates: [
      [33.15, 39.25],
      [33.58, 38.82],
      [34.02, 38.38],
      [34.42, 37.98],
      [34.72, 37.65],
    ],
  },
  {
    id: "ecemis",
    name: "Ecemiş Fay Zonu",
    turkishName: "Orta Toroslar — Kayseri Koridoru",
    faultType: "Sol yanal doğrultu atımlı",
    lengthKm: 300,
    slipRateMmYr: 2.5,
    maxHistoricalMagnitude: 6.6,
    stressLevel: "moderate",
    description:
      "Kayseri'den başlayarak Orta Toroslar üzerinden Mersin ve Akdeniz kıyısına kadar uzanan aktif levha içi fay koridoru.",
    affectedProvinces: ["Kayseri", "Niğde", "Adana", "Mersin"],
    coordinates: [
      [35.65, 38.90],
      [35.38, 38.45],
      [35.12, 37.95],
      [34.85, 37.40],
      [34.62, 36.85],
    ],
  },
  {
    id: "cyprus-arc",
    name: "Kıbrıs Yayı ve Helenik Hendek",
    turkishName: "Akdeniz Dalma-Batma Kuşağı",
    faultType: "Dalma-batma zonu",
    lengthKm: 650,
    slipRateMmYr: 18.0,
    maxHistoricalMagnitude: 7.4,
    stressLevel: "high",
    description:
      "Afrika levhasının Ege-Anadolu mikrolevhası altına daldığı, Muğla ve Antalya kıyılarında hissedilen derin depremleri üreten açık deniz sınırı.",
    affectedProvinces: ["Muğla", "Antalya", "Mersin"],
    coordinates: [
      [26.80, 36.25],
      [27.90, 36.15],
      [29.10, 36.05],
      [30.35, 36.20],
      [31.80, 35.95],
      [33.40, 35.80],
      [34.80, 35.95],
    ],
  },
];

export function distanceToFaultLineKm(lat: number, lng: number, fault: FaultLineDef): number {
  let minD = Infinity;
  for (const [fLng, fLat] of fault.coordinates) {
    const d = haversineKm(lat, lng, fLat, fLng);
    if (d < minD) minD = d;
  }
  return Math.round(minD * 10) / 10;
}

export function findNearestFaultLine(
  lat: number,
  lng: number,
): { fault: FaultLineDef; distanceKm: number } {
  let best = TURKEY_FAULT_LINES[0];
  let bestDist = Infinity;
  for (const f of TURKEY_FAULT_LINES) {
    const d = distanceToFaultLineKm(lat, lng, f);
    if (d < bestDist) {
      bestDist = d;
      best = f;
    }
  }
  return { fault: best, distanceKm: bestDist };
}
