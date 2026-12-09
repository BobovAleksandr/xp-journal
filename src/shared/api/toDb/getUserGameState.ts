"use server";

import { prisma } from "@/shared/lib/prisma";
import { toDateOnly } from "@/shared/utils/dateOnly";
import { getUserId } from "@/features/Auth/getUserId";
import type { TUserGameState } from "@/entities/game/model/userGameCache";

// Состояние игры для текущего пользователя (для прогрева клиентского кэша).
// Гость получает loggedIn: false, а не ошибку.
export async function getUserGameState(gameId: number): Promise<TUserGameState> {
  if (!Number.isInteger(gameId)) return { loggedIn: false };

  const userId = await getUserId();
  if (!userId) return { loggedIn: false };

  const userGame = await prisma.userGame.findUnique({
    where: { userId_id: { userId, id: gameId } },
  });

  return {
    loggedIn: true,
    inCollection: !!userGame,
    status: userGame?.status ?? "notCompleted",
    rating: userGame?.rating ?? 0,
    platinum: userGame?.platinum ?? false,
    note: userGame?.note ?? "",
    completedAt: toDateOnly(userGame?.completedAt),
  };
}
