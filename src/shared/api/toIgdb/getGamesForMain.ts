import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders } from "./igdb";
import { buildIgdbWhere } from "@/features/GamesFilter/actions/convertParams";
import type { TIgdbFilters } from "@/features/GamesFilter/model/types";
import { TClientGame, TIgdbGames } from "@/entities/game/model/types";

export default async function getGamesForMain(
  ids: number[],
  filters: TIgdbFilters = {}
): Promise<TClientGame[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games-main");

  try {
    if (ids.length === 0) return [];

    // Условие: игры пользователя + фильтры (тип, жанр, платформа, дата релиза)
    const whereClause = [`id = (${ids.join(",")})`, ...buildIgdbWhere(filters)].join(" & ");

    const response = await fetch(`${BASE_URL}${ENDPOINTS.GAMES}`, {
      method: 'POST',
      headers: await getIgdbHeaders(),
      body: `
        fields id, slug, name, cover.image_id;
        where ${whereClause};
        limit 500;
      `,
    });

    if (!response.ok) {
      throw new Error(`${response.status} - ${response.statusText}`);
    }

    const data: TIgdbGames[] = await response.json();

        return data.map(({ id, slug, name, cover }) => ({
      id,
      slug,
      name,
      cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
    }));
  } catch (error) {
    throw new Error(`Не удалось загрузить список игр: ${(error as Error).message}`);
  }
}
