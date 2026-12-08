import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders, isValidSlug } from "./igdb";
import type { TIgdbFilters } from "@/features/GamesFilter/model/types";
import type { TGameType, TGenre, TPlatform } from "@/entities/game/model/filterOptions";
import type { TIgdbGames } from "@/entities/game/model/types";
import { TClientCollection, TIgdbCollection } from "@/entities/collection/types";

// Условия на вложенный список игр IGDB не применяет, поэтому проверяем сами
function matchesFilters(game: TIgdbGames, filters: TIgdbFilters) {
  const { gameTypes = [], genres = [], platforms = [], releaseRange = {} } = filters;
  const date = game.first_release_date;

  if (gameTypes.length && !gameTypes.includes(String(game.game_type) as TGameType)) return false;
  if (genres.length && !game.genres?.some((id) => genres.includes(String(id) as TGenre))) return false;
  if (platforms.length && !game.platforms?.some((id) => platforms.includes(String(id) as TPlatform))) return false;
  if (releaseRange.from !== undefined && (date === undefined || date < releaseRange.from)) return false;
  if (releaseRange.to !== undefined && (date === undefined || date > releaseRange.to)) return false;
  return true;
}

export default async function getGamesByCollection(
  collectionSlug: string,
  filters: TIgdbFilters = {}
): Promise<TClientCollection | null> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`collection:${collectionSlug}`);

  try {
    if (!isValidSlug(collectionSlug)) return null;

    // IGDB не фильтрует вложенный список games через `games.game_type = (...)`:
    // условие отбирает только саму коллекцию. Поэтому фильтруем игры ниже, на нашей стороне.
    const whereClause = `slug = "${collectionSlug}"`;

    const response = await fetch(`${BASE_URL}${ENDPOINTS.COLLECTIONS}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body: `
        fields name, games.id, games.slug, games.name, games.game_type, games.first_release_date, games.genres, games.platforms, games.cover.image_id;
        where ${whereClause};
        limit 500;
      `,
    });

    if (!response.ok) {
      throw new Error(`Ошибка получения данных о серии игр`);
    }

    const dataArray: TIgdbCollection[] = await response.json();
    const collection = dataArray[0];

    if (!collection) return null;

    return {
      name: collection.name,
      games: collection.games
        .filter((game) => matchesFilters(game, filters))
        .map(({ id, slug, name, cover }) => ({
          id,
          slug,
          name,
          cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
        })),
    };
  } catch (error) {
    throw new Error(
      `Ошибка получения данных о серии игр: ${(error as Error).message}`
    );
  }
}
