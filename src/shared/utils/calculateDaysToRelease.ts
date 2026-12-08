import { cacheLife } from "next/cache";

// Результат кэшируется на час: новое Date() в рендере нельзя предрендерить, а точность до дня достаточна
export default async function calculateDaysToRelease(releaseDate: number) {
  "use cache";
  cacheLife("hours");

  if (!releaseDate) return { isReleased: false, daysToRelease: null };

  const today = new Date();
  const release = new Date(releaseDate * 1000);
  const days = Math.round((release.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (days <= 0) {
    return { isReleased: true };
  }

  return { isReleased: false, daysToRelease: days };
}