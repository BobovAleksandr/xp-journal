'use server';

import { TGameUser } from "@/entities/game/model/types";
import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";

export async function getUserGameById(gameId: number): Promise<TGameUser | null> {
  try {
    const userId = await requireUserId();

    return await prisma.userGame.findUnique({
      where: {
        userId_id: {
          userId,
          id: gameId,
        },
      },
    });
  } catch (error) {
    throw new Error(`Ошибка при получении данных об игре: ${(error as Error).message}`);
  }
}
