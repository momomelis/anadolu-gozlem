export type RiskLevel = "critical" | "high" | "moderate" | "low";

export interface ProvinceMetadata {
  plateCode: number;
  name: string;
  region:
    | "Marmara"
    | "Ege"
    | "Akdeniz"
    | "İç Anadolu"
    | "Karadeniz"
    | "Doğu Anadolu"
    | "Güneydoğu Anadolu";
  latitude: number;
  longitude: number;
  population: number;
  seismicZone: 1 | 2 | 3 | 4;
  securityRisk: RiskLevel;
  nearestFault: string;
}

export const TURKEY_PROVINCES: ProvinceMetadata[] = [
  { plateCode: 1, name: "Adana", region: "Akdeniz", latitude: 37.0000, longitude: 35.3213, population: 2270298, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 2, name: "Adıyaman", region: "Güneydoğu Anadolu", latitude: 37.7648, longitude: 38.2786, population: 604978, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 3, name: "Afyonkarahisar", region: "Ege", latitude: 38.7507, longitude: 30.5567, population: 751344, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 4, name: "Ağrı", region: "Doğu Anadolu", latitude: 39.7191, longitude: 43.0503, population: 511238, seismicZone: 1, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 5, name: "Amasya", region: "Karadeniz", latitude: 40.6499, longitude: 35.8353, population: 339529, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 6, name: "Ankara", region: "İç Anadolu", latitude: 39.9334, longitude: 32.8597, population: 5803482, seismicZone: 3, securityRisk: "high", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 7, name: "Antalya", region: "Akdeniz", latitude: 36.8969, longitude: 30.7133, population: 2696249, seismicZone: 2, securityRisk: "low", nearestFault: "Kıbrıs Yayı ve Helenik Hendek" },
  { plateCode: 8, name: "Artvin", region: "Karadeniz", latitude: 41.1828, longitude: 41.8183, population: 172356, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 9, name: "Aydın", region: "Ege", latitude: 37.8560, longitude: 27.8416, population: 1161702, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 10, name: "Balıkesir", region: "Marmara", latitude: 39.6484, longitude: 27.8826, population: 1273519, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 11, name: "Bilecik", region: "Marmara", latitude: 40.1451, longitude: 29.9799, population: 228058, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 12, name: "Bingöl", region: "Doğu Anadolu", latitude: 38.8855, longitude: 40.4966, population: 285655, seismicZone: 1, securityRisk: "high", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 13, name: "Bitlis", region: "Doğu Anadolu", latitude: 38.4006, longitude: 42.1095, population: 359747, seismicZone: 1, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 14, name: "Bolu", region: "Karadeniz", latitude: 40.7350, longitude: 31.6061, population: 324789, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 15, name: "Burdur", region: "Akdeniz", latitude: 37.7204, longitude: 30.2908, population: 277452, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 16, name: "Bursa", region: "Marmara", latitude: 40.1885, longitude: 29.0610, population: 3214571, seismicZone: 1, securityRisk: "moderate", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 17, name: "Çanakkale", region: "Marmara", latitude: 40.1553, longitude: 26.4142, population: 570499, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 18, name: "Çankırı", region: "İç Anadolu", latitude: 40.6013, longitude: 33.6134, population: 205501, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 19, name: "Çorum", region: "Karadeniz", latitude: 40.5506, longitude: 34.9556, population: 528351, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 20, name: "Denizli", region: "Ege", latitude: 37.7765, longitude: 29.0864, population: 1059082, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 21, name: "Diyarbakır", region: "Güneydoğu Anadolu", latitude: 37.9144, longitude: 40.2306, population: 1818133, seismicZone: 2, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 22, name: "Edirne", region: "Marmara", latitude: 41.6771, longitude: 26.5557, population: 419913, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 23, name: "Elazığ", region: "Doğu Anadolu", latitude: 38.6810, longitude: 39.2264, population: 604411, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 24, name: "Erzincan", region: "Doğu Anadolu", latitude: 39.7500, longitude: 39.5000, population: 243399, seismicZone: 1, securityRisk: "moderate", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 25, name: "Erzurum", region: "Doğu Anadolu", latitude: 39.9000, longitude: 41.2700, population: 749993, seismicZone: 1, securityRisk: "moderate", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 26, name: "Eskişehir", region: "İç Anadolu", latitude: 39.7767, longitude: 30.5206, population: 915418, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 27, name: "Gaziantep", region: "Güneydoğu Anadolu", latitude: 37.0662, longitude: 37.3833, population: 2164134, seismicZone: 1, securityRisk: "high", nearestFault: "Ölü Deniz Fay Zonu (Kuzey Kolu)" },
  { plateCode: 28, name: "Giresun", region: "Karadeniz", latitude: 40.9128, longitude: 38.3895, population: 461712, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 29, name: "Gümüşhane", region: "Karadeniz", latitude: 40.4603, longitude: 39.4814, population: 148539, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 30, name: "Hakkari", region: "Doğu Anadolu", latitude: 37.5744, longitude: 43.7408, population: 287625, seismicZone: 1, securityRisk: "critical", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 31, name: "Hatay", region: "Akdeniz", latitude: 36.2023, longitude: 36.1613, population: 1544640, seismicZone: 1, securityRisk: "high", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 32, name: "Isparta", region: "Akdeniz", latitude: 37.7648, longitude: 30.5566, population: 449777, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 33, name: "Mersin", region: "Akdeniz", latitude: 36.8121, longitude: 34.6415, population: 1938389, seismicZone: 3, securityRisk: "moderate", nearestFault: "Ecemiş Fay Zonu" },
  { plateCode: 34, name: "İstanbul", region: "Marmara", latitude: 41.0082, longitude: 28.9784, population: 15655924, seismicZone: 1, securityRisk: "high", nearestFault: "Ana Marmara Fayı (İstanbul Segmenti)" },
  { plateCode: 35, name: "İzmir", region: "Ege", latitude: 38.4237, longitude: 27.1428, population: 4479525, seismicZone: 1, securityRisk: "moderate", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 36, name: "Kars", region: "Doğu Anadolu", latitude: 40.6013, longitude: 43.0975, population: 278335, seismicZone: 2, securityRisk: "moderate", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 37, name: "Kastamonu", region: "Karadeniz", latitude: 41.3887, longitude: 33.7827, population: 388990, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 38, name: "Kayseri", region: "İç Anadolu", latitude: 38.7312, longitude: 35.4787, population: 1445683, seismicZone: 2, securityRisk: "low", nearestFault: "Ecemiş Fay Zonu" },
  { plateCode: 39, name: "Kırklareli", region: "Marmara", latitude: 41.7333, longitude: 27.2167, population: 377156, seismicZone: 3, securityRisk: "low", nearestFault: "Ana Marmara Fayı (İstanbul Segmenti)" },
  { plateCode: 40, name: "Kırşehir", region: "İç Anadolu", latitude: 39.1425, longitude: 34.1709, population: 247179, seismicZone: 1, securityRisk: "low", nearestFault: "Tuz Gölü Fay Zonu" },
  { plateCode: 41, name: "Kocaeli", region: "Marmara", latitude: 40.7654, longitude: 29.9408, population: 2102907, seismicZone: 1, securityRisk: "moderate", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 42, name: "Konya", region: "İç Anadolu", latitude: 37.8746, longitude: 32.4932, population: 2320241, seismicZone: 4, securityRisk: "low", nearestFault: "Tuz Gölü Fay Zonu" },
  { plateCode: 43, name: "Kütahya", region: "Ege", latitude: 39.4167, longitude: 29.9833, population: 575674, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 44, name: "Malatya", region: "Doğu Anadolu", latitude: 38.3552, longitude: 38.3095, population: 742725, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 45, name: "Manisa", region: "Ege", latitude: 38.6191, longitude: 27.4289, population: 1475716, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 46, name: "Kahramanmaraş", region: "Akdeniz", latitude: 37.5858, longitude: 36.9371, population: 1116618, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 47, name: "Mardin", region: "Güneydoğu Anadolu", latitude: 37.3212, longitude: 40.7245, population: 888874, seismicZone: 3, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 48, name: "Muğla", region: "Ege", latitude: 37.2153, longitude: 28.3636, population: 1066736, seismicZone: 1, securityRisk: "low", nearestFault: "Kıbrıs Yayı ve Helenik Hendek" },
  { plateCode: 49, name: "Muş", region: "Doğu Anadolu", latitude: 38.7433, longitude: 41.5065, population: 399879, seismicZone: 1, securityRisk: "moderate", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 50, name: "Nevşehir", region: "İç Anadolu", latitude: 38.6244, longitude: 34.7239, population: 315994, seismicZone: 3, securityRisk: "low", nearestFault: "Tuz Gölü Fay Zonu" },
  { plateCode: 51, name: "Niğde", region: "İç Anadolu", latitude: 37.9667, longitude: 34.6833, population: 377080, seismicZone: 3, securityRisk: "low", nearestFault: "Ecemiş Fay Zonu" },
  { plateCode: 52, name: "Ordu", region: "Karadeniz", latitude: 40.9839, longitude: 37.8764, population: 775800, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 53, name: "Rize", region: "Karadeniz", latitude: 41.0201, longitude: 40.5234, population: 350506, seismicZone: 4, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 54, name: "Sakarya", region: "Marmara", latitude: 40.7569, longitude: 30.3783, population: 1098115, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 55, name: "Samsun", region: "Karadeniz", latitude: 41.2867, longitude: 36.3300, population: 1377546, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 56, name: "Siirt", region: "Güneydoğu Anadolu", latitude: 37.9333, longitude: 41.9500, population: 347412, seismicZone: 1, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 57, name: "Sinop", region: "Karadeniz", latitude: 42.0231, longitude: 35.1531, population: 229716, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 58, name: "Sivas", region: "İç Anadolu", latitude: 39.7477, longitude: 37.0179, population: 650401, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 59, name: "Tekirdağ", region: "Marmara", latitude: 40.9833, longitude: 27.5167, population: 1167059, seismicZone: 1, securityRisk: "low", nearestFault: "Ana Marmara Fayı (İstanbul Segmenti)" },
  { plateCode: 60, name: "Tokat", region: "Karadeniz", latitude: 40.3167, longitude: 36.5500, population: 606934, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 61, name: "Trabzon", region: "Karadeniz", latitude: 41.0015, longitude: 39.7178, population: 824352, seismicZone: 4, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 62, name: "Tunceli", region: "Doğu Anadolu", latitude: 39.1079, longitude: 39.5401, population: 89317, seismicZone: 1, securityRisk: "high", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 63, name: "Şanlıurfa", region: "Güneydoğu Anadolu", latitude: 37.1591, longitude: 38.7969, population: 2213964, seismicZone: 3, securityRisk: "high", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 64, name: "Uşak", region: "Ege", latitude: 38.6823, longitude: 29.4082, population: 377001, seismicZone: 1, securityRisk: "low", nearestFault: "Batı Anadolu Fay ve Graben Sistemi" },
  { plateCode: 65, name: "Van", region: "Doğu Anadolu", latitude: 38.4891, longitude: 43.4089, population: 1127612, seismicZone: 1, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 66, name: "Yozgat", region: "İç Anadolu", latitude: 39.8181, longitude: 34.8147, population: 420699, seismicZone: 3, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 67, name: "Zonguldak", region: "Karadeniz", latitude: 41.4564, longitude: 31.7987, population: 591492, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 68, name: "Aksaray", region: "İç Anadolu", latitude: 38.3687, longitude: 34.0370, population: 438504, seismicZone: 3, securityRisk: "low", nearestFault: "Tuz Gölü Fay Zonu" },
  { plateCode: 69, name: "Bayburt", region: "Karadeniz", latitude: 40.2552, longitude: 40.2249, population: 86047, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 70, name: "Karaman", region: "İç Anadolu", latitude: 37.1759, longitude: 33.2287, population: 263960, seismicZone: 4, securityRisk: "low", nearestFault: "Tuz Gölü Fay Zonu" },
  { plateCode: 71, name: "Kırıkkale", region: "İç Anadolu", latitude: 39.8468, longitude: 33.5153, population: 285744, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 72, name: "Batman", region: "Güneydoğu Anadolu", latitude: 37.8812, longitude: 41.1351, population: 647205, seismicZone: 2, securityRisk: "high", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 73, name: "Şırnak", region: "Güneydoğu Anadolu", latitude: 37.5164, longitude: 42.4611, population: 570745, seismicZone: 1, securityRisk: "critical", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 74, name: "Bartın", region: "Karadeniz", latitude: 41.6344, longitude: 32.3375, population: 207238, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 75, name: "Ardahan", region: "Doğu Anadolu", latitude: 41.1105, longitude: 42.7022, population: 92819, seismicZone: 2, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 76, name: "Iğdır", region: "Doğu Anadolu", latitude: 39.9167, longitude: 44.0333, population: 209738, seismicZone: 2, securityRisk: "moderate", nearestFault: "Bitlis-Zagros Bindirme Kuşağı" },
  { plateCode: 77, name: "Yalova", region: "Marmara", latitude: 40.6500, longitude: 29.2667, population: 304780, seismicZone: 1, securityRisk: "low", nearestFault: "Ana Marmara Fayı (İstanbul Segmenti)" },
  { plateCode: 78, name: "Karabük", region: "Karadeniz", latitude: 41.2061, longitude: 32.6204, population: 255242, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
  { plateCode: 79, name: "Kilis", region: "Güneydoğu Anadolu", latitude: 36.7184, longitude: 37.1212, population: 155179, seismicZone: 2, securityRisk: "high", nearestFault: "Ölü Deniz Fay Zonu (Kuzey Kolu)" },
  { plateCode: 80, name: "Osmaniye", region: "Akdeniz", latitude: 37.0742, longitude: 36.2478, population: 557666, seismicZone: 1, securityRisk: "moderate", nearestFault: "Doğu Anadolu Fay Hattı" },
  { plateCode: 81, name: "Düzce", region: "Karadeniz", latitude: 40.8438, longitude: 31.1565, population: 409865, seismicZone: 1, securityRisk: "low", nearestFault: "Kuzey Anadolu Fay Hattı" },
];

export const PROVINCE_BY_CODE = new Map<number, ProvinceMetadata>(
  TURKEY_PROVINCES.map((p) => [p.plateCode, p]),
);

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestProvince(lat: number, lng: number): ProvinceMetadata {
  let nearest = TURKEY_PROVINCES[0];
  let minDist = Infinity;
  for (const p of TURKEY_PROVINCES) {
    const d = haversineKm(lat, lng, p.latitude, p.longitude);
    if (d < minDist) {
      minDist = d;
      nearest = p;
    }
  }
  return nearest;
}

export function computeOverallRisk(
  seismicZone: 1 | 2 | 3 | 4,
  securityRisk: RiskLevel,
  recentQuakes: number,
  recentAttacks: number,
  maxMag: number | null,
): RiskLevel {
  if (
    securityRisk === "critical" ||
    (maxMag !== null && maxMag >= 5.0) ||
    (seismicZone === 1 && recentQuakes >= 6) ||
    recentAttacks >= 4
  ) {
    return "critical";
  }
  if (
    securityRisk === "high" ||
    seismicZone === 1 ||
    (maxMag !== null && maxMag >= 4.0) ||
    recentAttacks >= 2
  ) {
    return "high";
  }
  if (seismicZone === 2 || securityRisk === "moderate" || recentQuakes >= 2) {
    return "moderate";
  }
  return "low";
}
