"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { TUserGameStatusKey } from "@/entities/game/model/constants";
import { parseGameId, parseRating, parseStatus } from "./validation";

export async function updateUserGame(
  gameId: string,
  rating: number,
  status: TUserGameStatusKey
) {
  try {
    const userId = await requireUserId();

    const userGame = await prisma.userGame.update({
      where: {
        userId_id: {
          userId,
          id: parseGameId(gameId),
        },
      },
      data: {
        rating: parseRating(rating),
        status: parseStatus(status),
      },
      select: {
        rating: true,
        status: true,
      },
    });

    return userGame;
  } catch (error) {
    throw new Error(
      `Не удалось обновить игру: ${(error as Error).message}`
    );
  }
}
