"use server";

import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { escapeIgdbString, getIgdbHeaders } from "./igdb";
import { TClientSearchGame, TIgdbSearchGame } from "@/entities/game/model/types";

const MAX_QUERY_LENGTH = 100;
const MAX_LIMIT = 50;
const MAX_OFFSET = 5000;

export default async function searchGamesByName(
  name: string,
  limit: number = 8,
  offset: number = 0
): Promise<TClientSearchGame[]> {
  try {
    const query = name.trim().slice(0, MAX_QUERY_LENGTH);
    if (!query) return [];

    const safeLimit = Math.min(Math.max(Math.trunc(limit) || 1, 1), MAX_LIMIT);
    const safeOffset = Math.min(Math.max(Math.trunc(offset) || 0, 0), MAX_OFFSET);

    const response = await fetch(`${BASE_URL}${ENDPOINTS.GAMES}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body: `
          fields name, slug, first_release_date, cover.image_id;
          search "${escapeIgdbString(query)}";
          where version_parent = null;
          limit ${safeLimit};
          offset ${safeOffset};
        `,
    });

    if (!response.ok) {
      throw new Error(`Ошибка получения данных об играх`);
    }

    const data: TIgdbSearchGame[] = await response.json();

    return data.map(({ first_release_date, cover, ...game }) => ({
      ...game,
      releaseDate: first_release_date,
      cover: cover ? { id: cover.id, imageId: cover.image_id } : undefined,
    }));
  } catch (error) {
    throw new Error(`Не удалось загрузить список игр: ${(error as Error).message}`);
  }
}
