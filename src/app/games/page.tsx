import GamesList from "@/widgets/GamesList/GamesList";
import getUserGames from "@/shared/api/toDb/getUserGames";
import getGamesForMain from "@/shared/api/toIgdb/getGamesForMain";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import { cookies } from "next/headers";
import { STATUS_KEYS } from "@/entities/game/model/constants";
import { convertUrlToFilter } from "@/features/GamesFilter/actions/convertParams";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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

  // Игры пользователя с сервера (фильтрация по статусу происходит во вкладках на клиенте)
  const userGames = await getUserGames(STATUS_KEYS);

  // Словарь игр пользователя
  const userGamesMap = new Map(userGames.map((ug) => [ug.id, ug]));

  // Id игр пользователя
  const userGamesIds = userGames.map((game) => game.id);

  // Игры для отображения на странице c IGDB
  const mainPageGames = await getGamesForMain(userGamesIds, filters.gameType);

  // Комбинируем данные с БД и IGDB для отображения на странице
  const userGamesFull = mainPageGames.map((game) => {
    const userGame = userGamesMap.get(game.id);

    return {
      ...game,
      status: userGame?.status ?? "notCompleted",
      rating: userGame?.rating ?? 0,
    };
  });

  // Сортируем игры по имени
  const userGamesFullSortedByname = [...userGamesFull].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return <GamesList games={userGamesFullSortedByname} />;
}
