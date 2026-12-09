// Дата без времени (день прохождения) хранится в БД как DATE, а по сети ходит строкой YYYY-MM-DD.
// UTC здесь намеренно: у такой даты нет часового пояса, и день не должен «съезжать» у пользователя

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Date из БД (полночь UTC) -> YYYY-MM-DD; пусто — пустая строка
export const toDateOnly = (date?: Date | null): string =>
  date ? date.toISOString().slice(0, 10) : "";

// YYYY-MM-DD -> Date (полночь UTC) или null, если строка не настоящая дата
export const parseDateOnly = (value: string): Date | null => {
  const match = ISO_RE.exec(value);
  if (!match) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || toDateOnly(date) !== value ? null : date;
};

// «12 декабря 2026»
export const formatDateOnly = (value: string): string => {
  const date = parseDateOnly(value);
  if (!date) return "";
  // «г.» после года отбрасываем: в строке «Пройдена 12 декабря 2026» оно лишнее
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date).replace(/\s*г\.$/, "");
};
