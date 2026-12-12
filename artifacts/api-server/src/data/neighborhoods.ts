import { TURKEY_PROVINCES, PROVINCE_BY_CODE, haversineKm, type RiskLevel } from "./provinces";
import { findNearestFaultLine } from "./faultLines";

export interface NeighborhoodDef {
  id: string;
  name: string;
  district: string;
  provinceCode: number;
  provinceName: string;
  region: string;
  latitude: number;
  longitude: number;
  soilClass: string;
  seismicRisk: RiskLevel;
  nearestFaultName: string;
  distanceToFaultKm: number;
  assemblyArea: string;
}

interface RawNeighborhood {
  name: string;
  district: string;
  provinceCode: number;
  lat: number;
  lng: number;
  soilClass: string;
  seismicRisk: RiskLevel;
  assemblyArea: string;
}

const CURATED_NEIGHBORHOODS: RawNeighborhood[] = [
  // İstanbul (34)
  { name: "Moda / Caferağa", district: "Kadıköy", provinceCode: 34, lat: 40.9854, lng: 29.0265, soilClass: "ZC (Sıkı Kum / Sert Kil)", seismicRisk: "high", assemblyArea: "Yoğurtçu Parkı ve Kalamış Parkı" },
  { name: "Levent / Etiler", district: "Beşiktaş", provinceCode: 34, lat: 41.0785, lng: 29.0135, soilClass: "ZB (Anakaya / Kireçtaşı)", seismicRisk: "moderate", assemblyArea: "Abbasağa Parkı ve Yıldız Parkı" },
  { name: "Ataköy 7-8-9-10", district: "Bakırköy", provinceCode: 34, lat: 40.9781, lng: 28.8547, soilClass: "ZD (Kıyı Alüvyonu)", seismicRisk: "critical", assemblyArea: "Atatürk Ormanı ve Bakırköy Botanik Parkı" },
  { name: "Ambarlı / Denizköşkler", district: "Avcılar", provinceCode: 34, lat: 40.9722, lng: 28.7185, soilClass: "ZE (Yumuşak Denizel Kil)", seismicRisk: "critical", assemblyArea: "Avcılar Sahil Parkı Toplanma Alanı" },
  { name: "Aksaray / Cerrahpaşa", district: "Fatih", provinceCode: 34, lat: 41.0068, lng: 28.9472, soilClass: "ZD (Tarihi Dolgu / Alüvyon)", seismicRisk: "critical", assemblyArea: "Yenikapı Etkinlik ve Toplanma Alanı" },
  { name: "Kuzguncuk / Çengelköy", district: "Üsküdar", provinceCode: 34, lat: 41.0361, lng: 29.0358, soilClass: "ZB (Boğaziçi Şisti)", seismicRisk: "moderate", assemblyArea: "Fethipaşa Korusu Toplanma Alanı" },
  { name: "Başıbüyük / Küçükyalı", district: "Maltepe", provinceCode: 34, lat: 40.9462, lng: 29.1380, soilClass: "ZC (Yamaç Geçiş Zemini)", seismicRisk: "high", assemblyArea: "Maltepe Orhangazi Şehir Parkı" },
  { name: "Yakuplu / Gürpınar", district: "Beylikdüzü", provinceCode: 34, lat: 40.9905, lng: 28.6458, soilClass: "ZD (Neojen Kil)", seismicRisk: "critical", assemblyArea: "Yaşam Vadisi 1. Etap" },

  // Ankara (6)
  { name: "Kızılay / Kavaklıdere", district: "Çankaya", provinceCode: 6, lat: 39.9179, lng: 32.8597, soilClass: "ZB (Andezit / Sert Zemin)", seismicRisk: "moderate", assemblyArea: "Kuğulu Park ve Güvenpark" },
  { name: "Batıkent / İvedik", district: "Yenimahalle", provinceCode: 6, lat: 39.9690, lng: 32.7315, soilClass: "ZC (Alüvyon Seki)", seismicRisk: "moderate", assemblyArea: "Harikalar Diyarı ve Botanik Park" },
  { name: "Eymir / Bahçelievler", district: "Gölbaşı", provinceCode: 6, lat: 39.7916, lng: 32.8058, soilClass: "ZC (Göl Havzası Zemini)", seismicRisk: "moderate", assemblyArea: "Mogan Parkı Acil Toplanma Alanı" },

  // İzmir (35)
  { name: "Alsancak / Kordon", district: "Konak", provinceCode: 35, lat: 38.4368, lng: 27.1432, soilClass: "ZE (Kıyı Alüvyon Dolgu)", seismicRisk: "critical", assemblyArea: "Kültürpark Fuar Alanı" },
  { name: "Bostanlı / Mavişehir", district: "Karşıyaka", provinceCode: 35, lat: 38.4642, lng: 27.0865, soilClass: "ZE (Delta Yumuşak Kili)", seismicRisk: "critical", assemblyArea: "Bostanlı Sahil Rekreasyon Alanı" },
  { name: "Mansuroğlu / Manavkuyu", district: "Bayraklı", provinceCode: 35, lat: 38.4610, lng: 27.1852, soilClass: "ZE (Derin Havza Alüvyonu)", seismicRisk: "critical", assemblyArea: "Hasanağa Bahçesi ve Bayraklı Sahil" },
  { name: "Sığacık / Çolak İbrahim", district: "Seferihisar", provinceCode: 35, lat: 38.1965, lng: 26.8355, soilClass: "ZD (Kıyı Havzası)", seismicRisk: "critical", assemblyArea: "Seferihisar Kapalı Pazar ve Meydan" },
  { name: "Özkanlar / Evka-3", district: "Bornova", provinceCode: 35, lat: 38.4685, lng: 27.2165, soilClass: "ZC (Dağ Eteği Alüvyonu)", seismicRisk: "high", assemblyArea: "Büyükpark ve Aşık Veysel Rekreasyon" },

  // Hatay (31)
  { name: "Odabaşı / Cumhuriyet", district: "Antakya", provinceCode: 31, lat: 36.2155, lng: 36.1580, soilClass: "ZE (Asi Nehri Alüvyonu)", seismicRisk: "critical", assemblyArea: "Hatay EXPO ve Stadyum Alanı" },
  { name: "Sümerler / Harbiye", district: "Defne", provinceCode: 31, lat: 36.1780, lng: 36.1450, soilClass: "ZD (Vadi Havzası)", seismicRisk: "critical", assemblyArea: "Defne Atatürk Parkı" },
  { name: "Çay / Modern Evler", district: "İskenderun", provinceCode: 31, lat: 36.5872, lng: 36.1735, soilClass: "ZE (Kıyı Sıvılaşma Bölgesi)", seismicRisk: "critical", assemblyArea: "İskenderun Sahil Anıt Alanı" },
  { name: "Çevlik / Atatürk", district: "Samandağ", provinceCode: 31, lat: 36.0850, lng: 35.9800, soilClass: "ZD (Kıyı Ovası)", seismicRisk: "critical", assemblyArea: "Samandağ Stadyum Alanı" },

  // Kahramanmaraş (46)
  { name: "Hayrullah / Şazibey", district: "Onikişubat", provinceCode: 46, lat: 37.5795, lng: 36.9155, soilClass: "ZD (Havza Alüvyonu)", seismicRisk: "critical", assemblyArea: "12 Şubat Parkı ve KAFUM Alanı" },
  { name: "İsmetpaşa / Yavuz Selim", district: "Dulkadiroğlu", provinceCode: 46, lat: 37.5750, lng: 36.9550, soilClass: "ZC (Yamaç Zemini)", seismicRisk: "critical", assemblyArea: "Dulkadiroğlu Millet Bahçesi" },
  { name: "Narlı / Ahmet Bozdağ", district: "Pazarcık", provinceCode: 46, lat: 37.4865, lng: 37.2950, soilClass: "ZD (Fay Vadisi Alüvyonu)", seismicRisk: "critical", assemblyArea: "Pazarcık Atatürk Parkı" },
  { name: "Güneşli / Ceyhan", district: "Elbistan", provinceCode: 46, lat: 38.2055, lng: 37.1985, soilClass: "ZD (Elbistan Ovası)", seismicRisk: "critical", assemblyArea: "Elbistan Millet Bahçesi" },

  // Gaziantep (27)
  { name: "İbrahimli / Batıkent", district: "Şehitkamil", provinceCode: 27, lat: 37.0790, lng: 37.3340, soilClass: "ZC (Kireçtaşı Platosu)", seismicRisk: "high", assemblyArea: "Dülükbaba Tabiat Parkı" },
  { name: "Karataş / Güneykent", district: "Şahinbey", provinceCode: 27, lat: 37.0240, lng: 37.3620, soilClass: "ZC (Sert Kil)", seismicRisk: "high", assemblyArea: "Şahinbey Parkı" },
  { name: "Bahçelievler / Atatürk", district: "Nurdağı", provinceCode: 27, lat: 37.1705, lng: 36.7375, soilClass: "ZD (Fay Koridoru)", seismicRisk: "critical", assemblyArea: "Nurdağı Stadyum Toplanma Alanı" },

  // Bursa (16) & Kocaeli (41) & Sakarya (54) & Düzce (81)
  { name: "Görükle / Özlüce", district: "Nilüfer", provinceCode: 16, lat: 40.2215, lng: 28.8820, soilClass: "ZD (Bursa Ovası)", seismicRisk: "high", assemblyArea: "Nilüfer Kent Ormanı" },
  { name: "Heykel / Altıparmak", district: "Osmangazi", provinceCode: 16, lat: 40.1830, lng: 29.0600, soilClass: "ZC (Uludağ Eteği)", seismicRisk: "high", assemblyArea: "Kültürpark Merinos Alanı" },
  { name: "Yahyakaptan / Alikahya", district: "İzmit", provinceCode: 41, lat: 40.7685, lng: 29.9720, soilClass: "ZD (Körfez Alüvyonu)", seismicRisk: "critical", assemblyArea: "Seka Park Acil Toplanma Alanı" },
  { name: "Kavaklı / Değirmendere", district: "Gölcük", provinceCode: 41, lat: 40.7175, lng: 29.8190, soilClass: "ZE (Kıyı Sıvılaşma)", seismicRisk: "critical", assemblyArea: "Gölcük Kavaklı Sahil Parkı" },
  { name: "Cumhuriyet / Semerciler", district: "Adapazarı", provinceCode: 54, lat: 40.7731, lng: 30.4025, soilClass: "ZE (Sakarya Nehri Havzası)", seismicRisk: "critical", assemblyArea: "Kent Park ve Aziz Duran Parkı" },
  { name: "Kültür / Aziziye", district: "Merkez", provinceCode: 81, lat: 40.8438, lng: 31.1565, soilClass: "ZD (Düzce Havzası)", seismicRisk: "critical", assemblyArea: "Düzce Anıtpark ve Millet Bahçesi" },

  // Diyarbakır (21), Şırnak (73), Hakkari (30), Mardin (47), Van (65)
  { name: "Bağcılar / Kaynartepe", district: "Bağlar", provinceCode: 21, lat: 37.9085, lng: 40.1950, soilClass: "ZC (Bazalt Seki)", seismicRisk: "moderate", assemblyArea: "Koşuyolu Parkı" },
  { name: "Diclekent / Fırat", district: "Kayapınar", provinceCode: 21, lat: 37.9420, lng: 40.1680, soilClass: "ZC (Sert Kil)", seismicRisk: "moderate", assemblyArea: "Park 75 Toplanma Alanı" },
  { name: "Nur / Cudi", district: "Cizre", provinceCode: 73, lat: 37.3300, lng: 42.1860, soilClass: "ZD (Dicle Alüvyonu)", seismicRisk: "high", assemblyArea: "Cizre Şehir Stadyumu" },
  { name: "Güngör / Cumhuriyet", district: "Yüksekova", provinceCode: 30, lat: 37.5740, lng: 44.2870, soilClass: "ZD (Dağ İçi Ovası)", seismicRisk: "critical", assemblyArea: "Yüksekova Şehir Stadyumu" },
  { name: "Yenişehir / 13 Mart", district: "Artuklu", provinceCode: 47, lat: 37.3260, lng: 40.7150, soilClass: "ZB (Kireçtaşı Sırtı)", seismicRisk: "moderate", assemblyArea: "15 Temmuz Demokrasi Parkı" },
  { name: "Bahçıvan / Halilağa", district: "İpekyolu", provinceCode: 65, lat: 38.4945, lng: 43.3850, soilClass: "ZD (Van Gölü Havzası)", seismicRisk: "critical", assemblyArea: "Atatürk Kültür Parkı" },
  { name: "Kışla / Vanyolu", district: "Erciş", provinceCode: 65, lat: 39.0285, lng: 43.3590, soilClass: "ZD (Alüvyon Yelpazesi)", seismicRisk: "critical", assemblyArea: "Erciş Sahil Parkı" },

  // Malatya (44), Elazığ (23), Adıyaman (2), Erzincan (24), Bingöl (12)
  { name: "Çöşnük / Zafer", district: "Battalgazi", provinceCode: 44, lat: 38.3590, lng: 38.3420, soilClass: "ZD (Havza Alüvyonu)", seismicRisk: "critical", assemblyArea: "Abdullah Gül Parkı" },
  { name: "Tecde / Bostanbaşı", district: "Yeşilyurt", provinceCode: 44, lat: 38.3280, lng: 38.2680, soilClass: "ZD (Yumuşak Alüvyon)", seismicRisk: "critical", assemblyArea: "Sümer Park Toplanma Alanı" },
  { name: "Abdullahpaşa / Sürsürü", district: "Merkez", provinceCode: 23, lat: 38.6680, lng: 39.1880, soilClass: "ZD (Elazığ Ovası)", seismicRisk: "critical", assemblyArea: "Kültür Park Toplanma Alanı" },
  { name: "Sümerevler / Bahçelievler", district: "Merkez", provinceCode: 2, lat: 37.7640, lng: 38.2780, soilClass: "ZD (Havza Dolgusu)", seismicRisk: "critical", assemblyArea: "Adıyaman Mimar Sinan Parkı" },
  { name: "Atatürk / İnönü", district: "Merkez", provinceCode: 24, lat: 39.7500, lng: 39.4910, soilClass: "ZE (Çek-Ayır Havzası)", seismicRisk: "critical", assemblyArea: "Erzincan Millet Bahçesi" },
  { name: "Kanireş / Kale", district: "Karlıova", provinceCode: 12, lat: 39.2950, lng: 41.0120, soilClass: "ZD (Üçlü Eklem Havzası)", seismicRisk: "critical", assemblyArea: "Karlıova Hükümet Meydanı" },

  // Adana (1), Antalya (7), Muğla (48), Denizli (20), Balıkesir (10), Tekirdağ (59)
  { name: "Ziyapaşa / Kurtuluş", district: "Seyhan", provinceCode: 1, lat: 37.0020, lng: 35.3210, soilClass: "ZD (Çukurova Alüvyonu)", seismicRisk: "high", assemblyArea: "Merkez Park Toplanma Alanı" },
  { name: "Lara / Fener", district: "Muratpaşa", provinceCode: 7, lat: 36.8540, lng: 30.7480, soilClass: "ZB (Traverten Platosu)", seismicRisk: "moderate", assemblyArea: "Karaalioğlu Parkı ve Düden Park" },
  { name: "Gümbet / Çarşı", district: "Bodrum", provinceCode: 48, lat: 37.0345, lng: 27.4220, soilClass: "ZC (Kıyı Vadisi)", seismicRisk: "high", assemblyArea: "Bodrum Belediye Meydanı" },
  { name: "Kınıklı / Bağbaşı", district: "Pamukkale", provinceCode: 20, lat: 37.7480, lng: 29.1040, soilClass: "ZD (Graben Tabanı)", seismicRisk: "high", assemblyArea: "İncilipınar Parkı" },
  { name: "Süleymanpaşa / Hürriyet", district: "Süleymanpaşa", provinceCode: 59, lat: 40.9780, lng: 27.5150, soilClass: "ZD (Marmara Kıyı Zemini)", seismicRisk: "critical", assemblyArea: "Tekirdağ Sahil Dolgu Alanı" },
];

function buildAllNeighborhoods(): NeighborhoodDef[] {
  const list: NeighborhoodDef[] = [];
  const coveredProvinces = new Set<number>();

  CURATED_NEIGHBORHOODS.forEach((raw, idx) => {
    const prov = PROVINCE_BY_CODE.get(raw.provinceCode)!;
    const { fault, distanceKm } = findNearestFaultLine(raw.lat, raw.lng);
    coveredProvinces.add(raw.provinceCode);
    list.push({
      id: `nb-${raw.provinceCode}-${idx + 1}`,
      name: raw.name,
      district: raw.district,
      provinceCode: prov.plateCode,
      provinceName: prov.name,
      region: prov.region,
      latitude: raw.lat,
      longitude: raw.lng,
      soilClass: raw.soilClass,
      seismicRisk: raw.seismicRisk,
      nearestFaultName: fault.name,
      distanceToFaultKm: distanceKm,
      assemblyArea: raw.assemblyArea,
    });
  });

  for (const prov of TURKEY_PROVINCES) {
    if (!coveredProvinces.has(prov.plateCode)) {
      const { fault, distanceKm } = findNearestFaultLine(prov.latitude, prov.longitude);
      const risk: RiskLevel =
        prov.seismicZone === 1
          ? "high"
          : prov.seismicZone === 2
            ? "moderate"
            : "low";
      const soil =
        prov.seismicZone === 1
          ? "ZD (Havza Alüvyonu)"
          : prov.seismicZone === 2
            ? "ZC (Sıkı Alüvyon)"
            : "ZB (Sert Kireçtaşı / Kaya)";

      list.push(
        {
          id: `nb-${prov.plateCode}-merkez`,
          name: `Cumhuriyet / Merkez`,
          district: `${prov.name} Merkez`,
          provinceCode: prov.plateCode,
          provinceName: prov.name,
          region: prov.region,
          latitude: prov.latitude,
          longitude: prov.longitude,
          soilClass: soil,
          seismicRisk: risk,
          nearestFaultName: fault.name,
          distanceToFaultKm: distanceKm,
          assemblyArea: `${prov.name} Millet Bahçesi ve Kent Meydanı`,
        },
        {
          id: `nb-${prov.plateCode}-yeni`,
          name: `Yeni Mahalle / Atatürk`,
          district: `${prov.name} Merkez`,
          provinceCode: prov.plateCode,
          provinceName: prov.name,
          region: prov.region,
          latitude: Number((prov.latitude + 0.025).toFixed(4)),
          longitude: Number((prov.longitude + 0.028).toFixed(4)),
          soilClass: "ZC (Kentsel Seki)",
          seismicRisk: risk,
          nearestFaultName: fault.name,
          distanceToFaultKm: Math.max(1, Number((distanceKm + 1.8).toFixed(1))),
          assemblyArea: `${prov.name} Şehir Stadyumu Toplanma Alanı`,
        },
      );
    }
  }

  return list;
}

export const TURKEY_NEIGHBORHOODS: NeighborhoodDef[] = buildAllNeighborhoods();

export function findNeighborhoodsNear(
  lat: number,
  lng: number,
  radiusKm: number,
): NeighborhoodDef[] {
  return TURKEY_NEIGHBORHOODS.map((n) => ({
    n,
    dist: haversineKm(lat, lng, n.latitude, n.longitude),
  }))
    .filter((item) => item.dist <= radiusKm)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 12)
    .map((item) => item.n);
}
