import { formatDistanceToNowStrict, format } from "date-fns";
import { tr } from "date-fns/locale";

export type Sev = "critical" | "high" | "moderate" | "low";

export const SEV_COLOR: Record<Sev, string> = {
  critical: "hsl(352 74% 44%)",
  high: "hsl(14 86% 52%)",
  moderate: "hsl(40 90% 46%)",
  low: "hsl(170 40% 36%)",
};

export const SEV_CLASS: Record<Sev, string> = {
  critical: "bg-[hsl(352_74%_44%)] text-[hsl(40_40%_98%)]",
  high: "bg-[hsl(14_86%_52%)] text-[hsl(40_40%_98%)]",
  moderate: "bg-[hsl(40_90%_52%)] text-[hsl(205_45%_13%)]",
  low: "bg-[hsl(170_40%_36%)] text-[hsl(40_40%_98%)]",
};

export const SEV_LABEL: Record<Sev, string> = {
  critical: "Kritik",
  high: "Yüksek",
  moderate: "Orta",
  low: "Düşük",
};

export const CAT_LABEL: Record<string, string> = {
  earthquake: "Deprem",
  attack: "Güvenlik Olayı",
  fault_advisory: "Fay Uyarısı",
};

export const REGIONS = [
  "Marmara",
  "Ege",
  "Akdeniz",
  "İç Anadolu",
  "Karadeniz",
  "Doğu Anadolu",
  "Güneydoğu Anadolu",
];

export const ATTACK_SUBTYPES = [
  "Çatışma",
  "Patlama / Uzaktan Saldırı",
  "Sivillere Yönelik Saldırı",
  "Protesto / Toplumsal Olay",
  "Stratejik Gelişme",
  "Kundaklama / Sabotaj",
];

export const QUAKE_SUBTYPES = [
  "Hissedilen Sarsıntı",
  "Büyük Deprem",
  "Orta Şiddette Deprem",
  "Hafif Sarsıntı",
  "Artçı Deprem",
  "Deprem Fırtınası",
];

export function magColor(m: number | null | undefined): string {
  if (m == null) return "hsl(205 14% 45%)";
  if (m >= 6) return SEV_COLOR.critical;
  if (m >= 5) return SEV_COLOR.high;
  if (m >= 4) return SEV_COLOR.moderate;
  return "hsl(196 64% 34%)";
}

export const ago = (d: string) => {
  try {
    return formatDistanceToNowStrict(new Date(d), { addSuffix: true, locale: tr });
  } catch {
    return "—";
  }
};

export const stamp = (d: string) => {
  try {
    return format(new Date(d), "dd MMM yyyy · HH:mm", { locale: tr });
  } catch {
    return d;
  }
};

export const fmtNum = (n: number) => new Intl.NumberFormat("tr-TR").format(n);
export const plate = (n: number) => String(n).padStart(2, "0");
