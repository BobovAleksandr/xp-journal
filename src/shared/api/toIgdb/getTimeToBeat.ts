import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type { TTimeToBeat } from "@/entities/game/model/types";
import { igdbPost } from "./releases";

// Время прохождения: сюжет (hastily), обычное (normally), на 100% (completely)
export default async function getTimeToBeat(gameId: number): Promise<TTimeToBeat | null> {
  "use cache: remote";
  cacheLife("days");
  cacheTag(`time-to-beat:${gameId}`);

  try {
    if (!Number.isInteger(gameId)) return null;

    const [data] = await igdbPost<TTimeToBeat[]>(
      ENDPOINTS.TIME_TO_BEAT,
      `fields hastily, normally, completely;
       where game_id = ${gameId};
       limit 1;`
    );

    if (!data || (!data.hastily && !data.normally && !data.completely)) return null;

    return { hastily: data.hastily, normally: data.normally, completely: data.completely };
  } catch {
    // Время прохождения — необязательная деталь: без неё страница игры остаётся целой
    return null;
  }
}
