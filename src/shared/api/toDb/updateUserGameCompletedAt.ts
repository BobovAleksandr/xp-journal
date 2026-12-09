"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { parseDateOnly, toDateOnly } from "@/shared/utils/dateOnly";
import { parseGameId } from "./validation";

const DAY_MS = 24 * 60 * 60 * 1000;

// Ручная правка дня прохождения. Пустая строка стирает дату. Дата — только у пройденной игры
// и не в будущем (запас в сутки на часовые пояса). Возвращает сохранённую дату
export async function updateUserGameCompletedAt(gameId: string, date: string): Promise<string> {
  try {
    const userId = await requireUserId();
    const id = parseGameId(gameId);

    let completedAt: Date | null = null;
    if (date) {
      completedAt = parseDateOnly(date);
      if (!completedAt) throw new Error("Некорректная дата");
      if (completedAt.getTime() > Date.now() + DAY_MS) throw new Error("Дата в будущем");
    }

    // updateMany: не пройденной игре дату не ставим
    const { count } = await prisma.userGame.updateMany({
      where: { userId, id, status: "completed" },
      data: { completedAt },
    });
    if (count === 0) throw new Error("Игра не отмечена как пройденная");

    return toDateOnly(completedAt);
  } catch (error) {
    throw new Error(`Не удалось сохранить дату: ${(error as Error).message}`);
  }
}
