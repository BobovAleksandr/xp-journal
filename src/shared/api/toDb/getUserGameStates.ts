"use server";

import { prisma } from "@/shared/lib/prisma";
import { toDateOnly } from "@/shared/utils/dateOnly";
import { getUserId } from "@/features/Auth/getUserId";
import type { TUserGameState } from "@/entities/game/model/userGameCache";

const MAX_IDS = 200;

// Состояния сразу нескольких игр для текущего пользователя (значки на постерах в списках).
// Гость получает loggedIn: false для каждой игры, а не ошибку.
export async function getUserGameStates(
  gameIds: number[]
): Promise<Record<number, TUserGameState>> {
  const ids = gameIds.filter((id) => Number.isInteger(id)).slice(0, MAX_IDS);
  const userId = await getUserId();

  if (!userId) {
    return Object.fromEntries(ids.map((id) => [id, { loggedIn: false } as const]));
  }

  const userGames = await prisma.userGame.findMany({
    where: { userId, id: { in: ids } },
  });
  const byId = new Map(userGames.map((userGame) => [userGame.id, userGame]));

  return Object.fromEntries(
    ids.map((id) => {
      const userGame = byId.get(id);
      return [
        id,
        {
          loggedIn: true,
          inCollection: !!userGame,
          status: userGame?.status ?? "notCompleted",
          rating: userGame?.rating ?? 0,
          platinum: userGame?.platinum ?? false,
          note: userGame?.note ?? "",
          completedAt: toDateOnly(userGame?.completedAt),
        } as const,
      ];
    })
  );
}
