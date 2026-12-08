import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type { TReleaseGame } from "@/entities/game/model/types";
import {
  DAY,
  RELEASE_GAME_TYPES,
  getUtcDayStart,
  igdbPost,
  toClientGame,
  type TIgdbReleaseGame,
} from "./releases";

const DAYS_AHEAD = 60;
const LIMIT = 24;

// Самые ожидаемые релизы ближайших двух месяцев (без сегодняшних). До выхода «популярность» — это hypes
export default async function getUpcomingReleases(): Promise<TReleaseGame[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("releases-upcoming");

  try {
    const from = getUtcDayStart() + DAY;
    const to = from + DAYS_AHEAD * DAY;

    const games = await igdbPost<TIgdbReleaseGame[]>(
      ENDPOINTS.GAMES,
      `fields id, slug, name, hypes, first_release_date, cover.image_id;
       where first_release_date >= ${from} & first_release_date < ${to}
         & game_type = ${RELEASE_GAME_TYPES} & cover != null & hypes != null;
       sort hypes desc;
       limit ${LIMIT};`
    );

    // Выбрали самые ожидаемые, а показываем по порядку выхода
    return games
      .sort((a, b) => (a.first_release_date ?? 0) - (b.first_release_date ?? 0))
      .map((game) => ({ ...toClientGame(game), releaseDate: game.first_release_date }));
  } catch (error) {
    throw new Error(`Не удалось загрузить ближайшие релизы: ${(error as Error).message}`);
  }
}
