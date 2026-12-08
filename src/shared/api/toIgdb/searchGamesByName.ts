"use server";

import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { escapeIgdbString, getIgdbHeaders } from "./igdb";
import { TClientSearchGame, TIgdbSearchGame } from "@/entities/game/model/types";

const MAX_QUERY_LENGTH = 100;
const MAX_LIMIT = 50;
const MAX_OFFSET = 5000;

type TSearchPage = {
  games: TClientSearchGame[];
  // Сколько записей вернул IGDB до фильтрации. Нужно, чтобы понять, есть ли следующая порция:
  // версии игр (version_parent) отбрасываются уже после выборки, и порция получается неполной.
  rawCount: number;
};

export async function searchGamesPage(
  name: string,
  limit: number = 8,
  offset: number = 0
): Promise<TSearchPage> {
  try {
    const query = name.trim().slice(0, MAX_QUERY_LENGTH);
    if (!query) return { games: [], rawCount: 0 };

    const safeLimit = Math.min(Math.max(Math.trunc(limit) || 1, 1), MAX_LIMIT);
    const safeOffset = Math.min(Math.max(Math.trunc(offset) || 0, 0), MAX_OFFSET);

    // Не используем where version_parent = null: IGDB применяет его после limit/offset,
    // и порции приходят неполными. Версии игр фильтруем сами.
    const response = await fetch(`${BASE_URL}${ENDPOINTS.GAMES}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body: `
          fields name, slug, first_release_date, cover.image_id, version_parent;
          search "${escapeIgdbString(query)}";
          limit ${safeLimit};
          offset ${safeOffset};
        `,
    });

    if (!response.ok) {
      throw new Error(`Ошибка получения данных об играх`);
    }

    const data: TIgdbSearchGame[] = await response.json();

    const games = data
      .filter((game) => !game.version_parent)
      .map(({ first_release_date, cover, version_parent, ...game }) => {
        void version_parent;
        return {
          ...game,
          releaseDate: first_release_date,
          cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
        };
      });

    return { games, rawCount: data.length };
  } catch (error) {
    throw new Error(`Не удалось загрузить список игр: ${(error as Error).message}`);
  }
}

// Короткий список для выпадающего поиска
export default async function searchGamesByName(
  name: string,
  limit: number = 8
): Promise<TClientSearchGame[]> {
  // Берём с запасом: часть записей отфильтруется как версии игр
  const { games } = await searchGamesPage(name, limit + 4, 0);
  return games.slice(0, limit);
}
