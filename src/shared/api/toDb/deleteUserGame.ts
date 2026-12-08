"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { parseGameId } from "./validation";

export default async function deleteUserGame(gameId: string) {
  try {
    const userId = await requireUserId();

    const deleted = await prisma.userGame.delete({
      where: {
        userId_id: {
          userId,
          id: parseGameId(gameId),
        },
      },
      select: { id: true },
    });

    return deleted;
  } catch (error) {
    throw new Error(`Не удалось удалить игру: ${(error as Error).message}`);
  }
}
