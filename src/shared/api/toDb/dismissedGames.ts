"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { parseGameId } from "./validation";

// Скрыть игру из рекомендаций пользователя («Не интересно»)
export async function dismissGame(gameId: string): Promise<void> {
  try {
    const userId = await requireUserId();
    const id = parseGameId(gameId);

    await prisma.dismissedGame.upsert({
      where: { userId_gameId: { userId, gameId: id } },
      create: { userId, gameId: id },
      update: {},
    });
  } catch (error) {
    throw new Error(`Не удалось скрыть игру: ${(error as Error).message}`);
  }
}

// Id игр, скрытых из рекомендаций текущего пользователя
export async function getDismissedGameIds(): Promise<number[]> {
  try {
    const userId = await requireUserId();

    const rows = await prisma.dismissedGame.findMany({
      where: { userId },
      select: { gameId: true },
    });

    return rows.map((row) => row.gameId);
  } catch (error) {
    throw new Error(`Не удалось загрузить скрытые игры: ${(error as Error).message}`);
  }
}
