export type TPlatformFamily = "pc" | "playstation" | "xbox" | "nintendo" | "mobile" | "other";

// Порядок семейств в ряду иконок
export const PLATFORM_FAMILY_ORDER: TPlatformFamily[] = [
  "pc",
  "playstation",
  "xbox",
  "nintendo",
  "mobile",
  "other",
];

export const PLATFORM_FAMILY_TITLES: Record<TPlatformFamily, string> = {
  pc: "ПК",
  playstation: "PlayStation",
  xbox: "Xbox",
  nintendo: "Nintendo",
  mobile: "Мобильные",
  other: "Другие",
};

// Платформы IGDB очень разнородны (десятки консолей), поэтому семейство определяем по названию
const FAMILY_PATTERNS: [TPlatformFamily, RegExp][] = [
  ["playstation", /playstation|\bps\d?\b|\bpsp\b|ps vita/i],
  ["xbox", /xbox/i],
  ["nintendo", /nintendo|\bwii\b|switch|game ?boy|famicom|\bsnes\b|\bnes\b|gamecube/i],
  ["pc", /\bpc\b|windows|\bmac\b|linux|\bdos\b/i],
  ["mobile", /\bios\b|android|iphone|ipad/i],
];

export function getPlatformFamily(name: string): TPlatformFamily {
  return FAMILY_PATTERNS.find(([, pattern]) => pattern.test(name))?.[0] ?? "other";
}
