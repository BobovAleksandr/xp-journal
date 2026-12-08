import { TGamesFilter, TIgdbFilters, TReleaseRange } from "../model/types";
import {
  GAME_TYPE_KEYS,
  GENRE_KEYS,
  MAXIMUM_GAME_RATING,
  PLATFORM_KEYS,
  USER_STATUS_KEYS,
} from "@/entities/game/model/filterOptions";

// Явно очищенный фильтр (показать всё)
const CLEARED_PARAM = "cleared=1";

type TSearchParams = { [key: string]: string | string[] | undefined };

const MAX_NAME_LENGTH = 100;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (value: string) =>
  DATE_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

export function convertFilterToUrl(filterState: TGamesFilter): string {
  const urlParams = new URLSearchParams();

  for (const [key, value] of Object.entries(filterState)) {
    const serialized = Array.isArray(value) ? value.join(",") : value;
    if (serialized) {
      urlParams.set(key, serialized);
    }
  }

  // Пустой фильтр кодируем маркером: без параметров proxy подставит фильтр по умолчанию
  return urlParams.toString() || CLEARED_PARAM;
}

export function convertUrlToFilter(searchParams: TSearchParams): TGamesFilter {
  // Значения из URL попадают в запросы к IGDB, поэтому пропускаем только известные ключи
  const list = <T extends string>(key: string, allowed: readonly string[]) => {
    const value = searchParams[key];
    if (typeof value !== "string" || !value) return [] as T[];
    return value.split(",").filter((item) => allowed.includes(item)) as T[];
  };
  const date = (key: string) => {
    const value = searchParams[key];
    return typeof value === "string" && isValidDate(value) ? value : "";
  };
  const rating = (key: string) => {
    const value = searchParams[key];
    if (typeof value !== "string" || !/^\d{1,2}$/.test(value)) return "";
    return +value <= MAXIMUM_GAME_RATING ? String(+value) : "";
  };

  const name = () => {
    const value = searchParams.name;
    return typeof value === "string" ? value.trim().slice(0, MAX_NAME_LENGTH) : "";
  };

  return {
    name: name(),
    gameStatus: list("gameStatus", USER_STATUS_KEYS),
    gameType: list("gameType", GAME_TYPE_KEYS),
    genres: list("genres", GENRE_KEYS),
    platforms: list("platforms", PLATFORM_KEYS),
    releaseFrom: date("releaseFrom"),
    releaseTo: date("releaseTo"),
    ratingFrom: rating("ratingFrom"),
    ratingTo: rating("ratingTo"),
  };
}

// Поиск по названию: без учёта регистра, по вхождению
export function matchesName(gameName: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return !needle || gameName.toLowerCase().includes(needle);
}

// Даты фильтра -> unix-секунды (UTC): «от» — начало дня, «до» — конец дня
export function getReleaseRange(filter: TGamesFilter): TReleaseRange {
  const range: TReleaseRange = {};
  if (filter.releaseFrom) {
    range.from = Date.parse(`${filter.releaseFrom}T00:00:00Z`) / 1000;
  }
  if (filter.releaseTo) {
    range.to = Date.parse(`${filter.releaseTo}T23:59:59Z`) / 1000;
  }
  return range;
}

// Условие IGDB where по диапазону релиза (пустая строка, если диапазон не задан)
export function buildReleaseWhere(range: TReleaseRange, field: string): string {
  const parts: string[] = [];
  if (range.from !== undefined) parts.push(`${field} >= ${Math.trunc(range.from)}`);
  if (range.to !== undefined) parts.push(`${field} <= ${Math.trunc(range.to)}`);
  return parts.join(" & ");
}

// Часть фильтра, относящаяся к данным IGDB
export function getIgdbFilters(filter: TGamesFilter): TIgdbFilters {
  return {
    gameTypes: filter.gameType,
    releaseRange: getReleaseRange(filter),
    genres: filter.genres,
    platforms: filter.platforms,
  };
}

// Условие IGDB where по жанрам и платформам («любой из выбранных»)
export function buildIgdbWhere(filters: TIgdbFilters): string[] {
  const parts: string[] = [];
  if (filters.gameTypes?.length) parts.push(`game_type = (${filters.gameTypes.join(",")})`);
  if (filters.genres?.length) parts.push(`genres = (${filters.genres.join(",")})`);
  if (filters.platforms?.length) parts.push(`platforms = (${filters.platforms.join(",")})`);
  const release = buildReleaseWhere(filters.releaseRange ?? {}, "first_release_date");
  if (release) parts.push(release);
  return parts;
}
