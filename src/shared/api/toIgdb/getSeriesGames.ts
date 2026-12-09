import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type { TSeriesGame } from "@/entities/game/model/types";
import { isValidSlug } from "./igdb";
import { igdbPost, RELEASE_GAME_TYPES, toClientGame, type TIgdbReleaseGame } from "./releases";

const SERIES_LIMIT = 100;

// Игры серии по порядку выхода: только полноценные части, без DLC, модов и сборников
export default async function getSeriesGames(collectionSlug: string): Promise<TSeriesGame[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`series-games:${collectionSlug}`);

  try {
    if (!isValidSlug(collectionSlug)) return [];

    const games = await igdbPost<TIgdbReleaseGame[]>(
      ENDPOINTS.GAMES,
      `fields id, slug, name, first_release_date, cover.image_id;
       where collections.slug = "${collectionSlug}" & game_type = ${RELEASE_GAME_TYPES};
       sort first_release_date asc;
       limit ${SERIES_LIMIT};`
    );

    return games.map((game) => ({
      ...toClientGame(game),
      releaseDate: game.first_release_date,
    }));
  } catch (error) {
    throw new Error(`Не удалось загрузить игры серии: ${(error as Error).message}`);
  }
}
