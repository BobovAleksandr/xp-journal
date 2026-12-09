import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders } from "./igdb";
import type { TClientGame } from "@/entities/game/model/types";

// Типы игр для новостей о релизах: основная игра, самостоятельное дополнение, ремейк, ремастер, расширенное издание.
// Порты, DLC, моды и сборники только засоряют ленту
export const RELEASE_GAME_TYPES = "(0,4,8,9,10)";

const SECONDS_IN_DAY = 24 * 60 * 60;

// Даты релизов в IGDB — полночь UTC, поэтому границы дня считаем тоже в UTC
export function getUtcDayStart(date = new Date()): number {
  return Math.floor(date.getTime() / 1000 / SECONDS_IN_DAY) * SECONDS_IN_DAY;
}

export const DAY = SECONDS_IN_DAY;

export type TIgdbReleaseGame = {
  id: number;
  slug: string;
  name: string;
  hypes?: number;
  first_release_date?: number;
  cover?: { id: number; image_id: string };
};

const RATE_LIMIT_RETRIES = 3;
const RATE_LIMIT_DELAY_MS = 350;

// IGDB пускает 4 запроса в секунду, а страница игры бьёт по нему параллельно:
// при 429 ждём и повторяем, а не роняем страницу
export async function igdbPost<T>(endpoint: string, body: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body,
    });

    if (response.status === 429 && attempt < RATE_LIMIT_RETRIES) {
      await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_DELAY_MS * (attempt + 1)));
      continue;
    }

    if (!response.ok) {
      throw new Error(`${response.status} - ${response.statusText}`);
    }

    return response.json();
  }
}

// Несколько запросов одним HTTP-вызовом (до 10): IGDB считает это одним запросом.
// Возвращает результаты по имени, которое дали запросу
export async function igdbMultiQuery(
  queries: { endpoint: string; name: string; body: string }[]
): Promise<Record<string, unknown[]>> {
  const body = queries
    .map(({ endpoint, name, body }) => `query ${endpoint.replace(/\/$/, "")} "${name}" { ${body} };`)
    .join("\n");

  const data = await igdbPost<{ name: string; result: unknown[] }[]>("multiquery", body);
  return Object.fromEntries(data.map(({ name, result }) => [name, result ?? []]));
}

export function toClientGame({ id, slug, name, cover }: TIgdbReleaseGame): TClientGame {
  return {
    id,
    slug,
    name,
    cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
  };
}

// Рейтинг ожидания: сколько людей добавили игру в «Want to Play» (popularity_primitives IGDB).
// Значения нормированы, но для сравнения игр между собой этого достаточно
export async function getWantToPlayScores(ids: number[]): Promise<Map<number, number>> {
  if (ids.length === 0) return new Map();

  const data = await igdbPost<{ game_id: number; value: number }[]>(
    ENDPOINTS.POPULARITY,
    `fields game_id, value;
     where popularity_type = 2 & game_id = (${ids.join(",")});
     limit 500;`
  );

  return new Map(data.map(({ game_id, value }) => [game_id, value]));
}

export { ENDPOINTS };
