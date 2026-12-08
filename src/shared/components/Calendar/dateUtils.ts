export const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

// Месяц 0-11 -> строка YYYY-MM-DD
export const toIso = (year: number, month: number, day: number) =>
  `${pad(year, 4)}-${pad(month + 1)}-${pad(day)}`;

export const todayIso = () => {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
};

export const parseIso = (iso: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return { year: +match[1], month: +match[2] - 1, day: +match[3] };
};

// Дата существует (отсекает 31.02 и т.п.)
export const isRealDate = (year: number, month: number, day: number) => {
  if (year < 1000 || month < 0 || month > 11 || day < 1) return false;
  return day <= new Date(year, month + 1, 0).getDate();
};

// YYYY-MM-DD -> ДД.ММ.ГГГГ
export const isoToDisplay = (iso: string) => {
  const parts = parseIso(iso);
  return parts
    ? `${pad(parts.day)}.${pad(parts.month + 1)}.${pad(parts.year, 4)}`
    : "";
};

// Оставляет только цифры и расставляет точки: 12032020 -> 12.03.2020
export const maskDate = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const d = digits.slice(0, 2);
  const m = digits.slice(2, 4);
  const y = digits.slice(4, 8);
  return [d, m, y].filter(Boolean).join(".");
};

// ДД.ММ.ГГГГ -> YYYY-MM-DD, либо null, если дата неполная или несуществующая
export const displayToIso = (display: string) => {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(display);
  if (!match) return null;
  const [day, month, year] = [+match[1], +match[2] - 1, +match[3]];
  return isRealDate(year, month, day) ? toIso(year, month, day) : null;
};
