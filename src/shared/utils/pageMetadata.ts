import type { TGameClient } from "@/entities/game/model/types";

// Поисковики показывают около 155–160 символов описания
const DESCRIPTION_LIMIT = 160;

// Обрезает по границе слова и склеивает переносы строк, чтобы описание было одной строкой
export function truncate(text: string, limit = DESCRIPTION_LIMIT): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
}

const getYear = (releaseDate?: number) =>
  releaseDate ? new Date(releaseDate * 1000).getUTCFullYear() : null;

// Заголовок игры: название и год выхода, если он известен
export function gameTitle(game: Pick<TGameClient, "name" | "releaseDate">): string {
  const year = getYear(game.releaseDate);
  return year ? `${game.name} (${year})` : game.name;
}

// Описание игры: начало описания из IGDB, а если его нет — перечень того, что есть на странице
export function gameDescription(
  game: Pick<TGameClient, "name" | "summary" | "releaseDate" | "platforms" | "genres">
): string {
  if (game.summary) return truncate(game.summary);

  const year = getYear(game.releaseDate);
  const platforms = game.platforms?.map((platform) => platform.name).slice(0, 3).join(", ");
  const genres = game.genres?.map((genre) => genre.name).slice(0, 3).join(", ");
  const parts = [
    `${game.name}${year ? `, ${year}` : ""}`,
    platforms && `платформы: ${platforms}`,
    genres && `жанры: ${genres}`,
    "время прохождения, скриншоты и видео",
  ].filter(Boolean);

  return truncate(parts.join(". ") + ".");
}
