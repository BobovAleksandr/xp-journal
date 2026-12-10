import type { Metadata } from "next";
import { toDateOnly } from "@/shared/utils/dateOnly";
import GamesList from "@/widgets/GamesList/GamesList";
import getUserGames from "@/shared/api/toDb/getUserGames";
import getGamesForMain from "@/shared/api/toIgdb/getGamesForMain";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import { cookies } from "next/headers";
import { STATUS_KEYS } from "@/entities/game/model/constants";
import { convertUrlToFilter, getIgdbFilters, matchesName } from "@/features/GamesFilter/actions/convertParams";

export const metadata: Metadata = {
  title: "Мои игры",
  description:
    "Ваша коллекция игр: статусы прохождения, оценки и заметки. Фильтры по платформам, жанрам и годам выхода.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const currentCookies = (await cookies()).toString();
  const session = await getCurrentSession(currentCookies);

  const filters = convertUrlToFilter(params);

  const userId = session?.user.id;
  if (!userId) return null;

  // Игры пользователя с сервера; фильтры по статусу и оценке — свои данные из БД
  const allUserGames = await getUserGames(STATUS_KEYS);
  const ratingFrom = filters.ratingFrom === "" ? 0 : +filters.ratingFrom;
  const ratingTo = filters.ratingTo === "" ? Infinity : +filters.ratingTo;
  const userGames = allUserGames.filter(
    (game) =>
      (filters.gameStatus.length === 0 ||
        filters.gameStatus.includes(game.status)) &&
      game.rating >= ratingFrom &&
      game.rating <= ratingTo
  );

  // Словарь игр пользователя
  const userGamesMap = new Map(userGames.map((ug) => [ug.id, ug]));

  // Id игр пользователя
  const userGamesIds = userGames.map((game) => game.id);

  // Игры для отображения на странице c IGDB
  const mainPageGames = await getGamesForMain(userGamesIds, getIgdbFilters(filters));

  // Комбинируем данные с БД и IGDB для отображения на странице
  const userGamesFull = mainPageGames
    .filter((game) => matchesName(game.name, filters.name))
    .map((game) => {
    const userGame = userGamesMap.get(game.id);

    return {
      ...game,
      status: userGame?.status ?? "notCompleted",
      rating: userGame?.rating ?? 0,
      platinum: userGame?.platinum ?? false,
      note: userGame?.note ?? "",
      completedAt: toDateOnly(userGame?.completedAt),
    };
  });

  // Сортируем игры по имени
  const userGamesFullSortedByname = [...userGamesFull].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return <GamesList games={userGamesFullSortedByname} />;
}
