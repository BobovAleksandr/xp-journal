import { cacheLife } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type { TSimilarGame } from "@/entities/game/model/types";
import { igdbPost, toClientGame, type TIgdbReleaseGame } from "./releases";

// Берём с большим запасом: из пула потом вычитаются игры пользователя и скрытые, а показываем только верх списка
const FAVORITES_LIMIT = 50; // лимит IGDB на запрос и на where id = (...)
const CANDIDATES_LIMIT = 500;

// Игры, похожие на переданные (по similar_games IGDB). Чем больше любимых игр указывает на кандидата, тем он выше.
// Игры пользователя здесь не исключаем: от них зависит только ключ кэша, исключаем уже на странице
export default async function getSimilarGames(favoriteIds: number[]): Promise<TSimilarGame[]> {
  "use cache";
  cacheLife("hours");

  try {
    if (favoriteIds.length === 0) return [];

    const favorites = await igdbPost<{ id: number; name: string; similar_games?: number[] }[]>(
      ENDPOINTS.GAMES,
      `fields id, name, similar_games;
       where id = (${favoriteIds.join(",")});
       limit ${FAVORITES_LIMIT};`
    );

    const sources = new Map<number, string[]>();
    favorites.forEach(({ name, similar_games = [] }) =>
      similar_games.forEach((id) => sources.set(id, [...(sources.get(id) ?? []), name]))
    );

    const topIds = [...sources.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, CANDIDATES_LIMIT)
      .map(([id]) => id);

    if (topIds.length === 0) return [];

    const games = await igdbPost<TIgdbReleaseGame[]>(
      ENDPOINTS.GAMES,
      `fields id, slug, name, cover.image_id;
       where id = (${topIds.join(",")}) & cover != null;
       limit ${CANDIDATES_LIMIT};`
    );

    const byId = new Map(games.map((game) => [game.id, game]));

    // Сохраняем порядок по релевантности
    return topIds.flatMap((id) => {
      const game = byId.get(id);
      return game ? [{ ...toClientGame(game), sources: sources.get(id) ?? [] }] : [];
    });
  } catch (error) {
    throw new Error(`Не удалось загрузить похожие игры: ${(error as Error).message}`);
  }
}
