"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { TUserGameStatusKey } from "@/entities/game/model/constants";
import { parseGameId, parseRating, parseStatus } from "./validation";

export async function updateUserGame(
  gameId: string,
  rating: number,
  status: TUserGameStatusKey,
  platinum?: boolean
) {
  try {
    const userId = await requireUserId();

    const parsedStatus = parseStatus(status);

    const userGame = await prisma.userGame.update({
      where: {
        userId_id: {
          userId,
          id: parseGameId(gameId),
        },
      },
      data: {
        // У «Хочу пройти» оценки нет
        rating: parsedStatus === "toPlay" ? 0 : parseRating(rating),
        status: parsedStatus,
        // Платина возможна только у пройденной игры; не передали — не трогаем
        platinum: parsedStatus === "completed" ? platinum : false,
      },
      select: {
        rating: true,
        status: true,
        platinum: true,
      },
    });

    return userGame;
  } catch (error) {
    throw new Error(
      `Не удалось обновить игру: ${(error as Error).message}`
    );
  }
}
