import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders, isValidSlug } from "./igdb";
import { TGameType } from "@/entities/game/model/constants";
import { TClientCollection, TIgdbCollection } from "@/entities/collection/types";

export default async function getGamesByCollection(
  collectionSlug: string,
  gameTypes: TGameType[] = []
): Promise<TClientCollection | null> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`collection:${collectionSlug}`);

  try {
    if (!isValidSlug(collectionSlug)) return null;

    // where для коллекции
    let whereClause = `slug = "${collectionSlug}"`;

    // опциональный фильтр по типам игр внутри коллекции
    if (gameTypes.length > 0) {
      whereClause += ` & games.game_type = (${gameTypes.join(",")})`;
    }

    const response = await fetch(`${BASE_URL}${ENDPOINTS.COLLECTIONS}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body: `
        fields name, games.id, games.slug, games.name, games.game_type, games.cover.image_id;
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
      games: collection.games.map(({ id, slug, name, cover }) => ({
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
