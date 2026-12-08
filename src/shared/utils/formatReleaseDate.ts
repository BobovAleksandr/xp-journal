const formatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  timeZone: "UTC", // Даты релизов IGDB — полночь UTC, в других поясах дата уехала бы на день
});

export default function formatReleaseDate(timestamp: number): string {
  return formatter.format(new Date(timestamp * 1000));
}
