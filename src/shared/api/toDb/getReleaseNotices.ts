"use server";

import { prisma } from "@/shared/lib/prisma";
import { getUserId, requireUserId } from "@/features/Auth/getUserId";
import { ENDPOINTS } from "@/app/constants";
import { WEBSITE_TYPE } from "@/entities/game/model/constants";
import type { TWebsite } from "@/entities/game/model/types";
import { DAY, igdbPost } from "@/shared/api/toIgdb/releases";
import { parseGameId } from "./validation";

export type TReleaseNoticeGame = {
  id: number;
  slug: string;
  name: string;
  coverImageId?: string;
  websites: TWebsite[];
  // Дата выхода (unix-время)
  releaseDate: number;
  // Игра вышла раньше сегодняшнего дня: пользователь не заходил в день релиза
  isMissed: boolean;
};

type TIgdbNoticeGame = {
  id: number;
  slug: string;
  name: string;
  first_release_date: number;
  cover?: { image_id: string };
  websites?: TWebsite[];
};

const LOCAL_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Игры из «Хочу пройти», добавленные до выхода и уже вышедшие, о которых пользователю ещё не сообщали.
// Дату «сегодня» присылает клиент (локальный календарный день пользователя), потому что даты релизов
// в IGDB — полночь UTC, и сравнивать их нужно как календарные даты, а не как моменты времени.
// Без авторизации и при сбое возвращает пустой список: оповещение необязательно.
export async function getReleaseNotices(localDate: string): Promise<TReleaseNoticeGame[]> {
  try {
    const userId = await getUserId();
    if (!userId || !LOCAL_DATE_RE.test(localDate)) return [];

    const todayStart = Date.parse(`${localDate}T00:00:00Z`) / 1000;
    if (!Number.isFinite(todayStart)) return [];

    const pending = await prisma.userGame.findMany({
      where: { userId, status: "toPlay", releaseNoticePending: true },
      select: { id: true },
    });
    if (pending.length === 0) return [];

    const data = await igdbPost<TIgdbNoticeGame[]>(
      ENDPOINTS.GAMES,
      `fields id, slug, name, first_release_date, cover.image_id, websites.url, websites.type;
       where id = (${pending.map(({ id }) => id).join(",")})
         & first_release_date < ${todayStart + DAY};
       sort first_release_date asc;
       limit 50;`
    );

    return data.map((game) => ({
      id: game.id,
      slug: game.slug,
      name: game.name,
      coverImageId: game.cover?.image_id,
      // Только сайты, для которых у нас есть значок
      websites: (game.websites ?? []).filter((site) => site.type && site.type in WEBSITE_TYPE),
      releaseDate: game.first_release_date,
      isMissed: game.first_release_date < todayStart,
    }));
  } catch {
    return [];
  }
}

// Окно оповещения закрыто: больше эту игру не показываем
export async function markReleaseNoticeSeen(gameId: number): Promise<void> {
  try {
    const userId = await requireUserId();

    await prisma.userGame.updateMany({
      where: { userId, id: parseGameId(String(gameId)) },
      data: { releaseNoticePending: false },
    });
  } catch (error) {
    throw new Error(`Не удалось сохранить: ${(error as Error).message}`);
  }
}
