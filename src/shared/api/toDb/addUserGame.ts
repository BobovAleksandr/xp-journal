"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { parseGameId } from "./validation";

export async function addUserGame(gameId: string) {
  try {
    const userId = await requireUserId();

    const userGame = await prisma.userGame.create({
      data: {
        userId,
        id: parseGameId(gameId),
        rating: 0,
        status: "notCompleted",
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
      `Не удалось добавить игру: ${(error as Error).message}`
    );
  }
}
