"use server";

import { prisma } from "@/shared/lib/prisma";
import { requireUserId } from "@/features/Auth/getUserId";
import { isRatedStatus, type TUserGameStatusKey } from "@/entities/game/model/filterOptions";
import getFirstReleaseDate from "@/shared/api/toIgdb/getFirstReleaseDate";
import { getUtcDayStart } from "@/shared/api/toIgdb/releases";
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
    const id = parseGameId(gameId);

    // Оповещение о релизе ждёт игру, которую поставили в «Хочу пройти» до выхода.
    // Решаем только при смене статуса: повторное сохранение «Хочу пройти» ничего не сбрасывает
    const current = await prisma.userGame.findUnique({
      where: { userId_id: { userId, id } },
      select: { status: true },
    });
    let releaseNoticePending: boolean | undefined;
    if (parsedStatus !== "toPlay") {
      releaseNoticePending = false;
    } else if (current?.status !== "toPlay") {
      const releaseDate = await getFirstReleaseDate(id);
      // IGDB недоступен — лучше не оповещать, чем сообщить о «вышедшей» игре, которая вышла давно.
      // Дата релиза — полночь UTC, поэтому игра, выходящая сегодня, уже «в прошлом» по времени,
      // но оповестить о ней нужно: сравниваем по началу текущего дня
      releaseNoticePending =
        releaseDate === null ? false : !releaseDate || releaseDate >= getUtcDayStart();
    }

    const userGame = await prisma.userGame.update({
      where: {
        userId_id: {
          userId,
          id,
        },
      },
      data: {
        releaseNoticePending,
        // Оценка есть только у игр, в которые играли
        rating: isRatedStatus(parsedStatus) ? parseRating(rating) : 0,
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
