// Секунды -> «45 мин» или «12,5 ч» (с точностью до получаса)
export default function formatDuration(seconds: number): string {
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))} мин`;

  const hours = Math.round(seconds / 1800) / 2;
  return `${hours.toLocaleString("ru-RU")} ч`;
}
