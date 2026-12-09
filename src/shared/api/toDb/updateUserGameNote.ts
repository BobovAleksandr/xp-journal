"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { GAME_NOTE_MAX_LENGTH } from "@/entities/game/model/filterOptions";
import { parseGameId } from "./validation";

// Сохранить личную заметку об игре. Пустая заметка стирает прежнюю. Возвращает сохранённый текст
export async function updateUserGameNote(gameId: string, note: string): Promise<string> {
  try {
    const userId = await requireUserId();
    const text = note.trim();

    if (text.length > GAME_NOTE_MAX_LENGTH) {
      throw new Error(`Заметка длиннее ${GAME_NOTE_MAX_LENGTH} символов`);
    }

    await prisma.userGame.update({
      where: { userId_id: { userId, id: parseGameId(gameId) } },
      data: { note: text || null },
    });

    return text;
  } catch (error) {
    throw new Error(`Не удалось сохранить заметку: ${(error as Error).message}`);
  }
}
