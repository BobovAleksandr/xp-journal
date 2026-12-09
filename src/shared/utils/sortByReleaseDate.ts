// Сначала новые, игры без даты выхода — в конце. Исходный массив не меняется
export function sortByReleaseDateDesc<T>(items: T[], getDate: (item: T) => number | undefined): T[] {
  return [...items].sort((a, b) => (getDate(b) ?? -Infinity) - (getDate(a) ?? -Infinity));
}
