import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders, isValidSlug } from "./igdb";
import type { TIgdbFilters } from "@/features/GamesFilter/model/types";
import { matchesIgdbFilters } from "@/features/GamesFilter/actions/convertParams";
import { TClientCollection, TIgdbCollection } from "@/entities/collection/types";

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
        .filter((game) => matchesIgdbFilters(game, filters))
        .map(({ id, slug, name, cover, first_release_date }) => ({
          id,
          slug,
          name,
          releaseDate: first_release_date,
          cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
        })),
    };
  } catch (error) {
    throw new Error(
      `Ошибка получения данных о серии игр: ${(error as Error).message}`
    );
  }
}
