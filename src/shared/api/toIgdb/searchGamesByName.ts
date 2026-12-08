"use server";

import { TClientSearchGame } from "@/entities/game/model/types";
import { fetchSearchPage, type TSearchPage } from "./fetchSearchPage";

// Server Action: вызывается и с клиента (подгрузка при прокрутке, выпадающий поиск).
// Само чтение из IGDB кэшируется в fetchSearchPage.
export async function searchGamesPage(
  name: string,
  limit: number = 8,
  offset: number = 0
): Promise<TSearchPage> {
  return fetchSearchPage(name, limit, offset);
}

// Короткий список для выпадающего поиска
export default async function searchGamesByName(
  name: string,
  limit: number = 8
): Promise<TClientSearchGame[]> {
  // Берём с запасом: часть записей отфильтруется как версии игр
  const { games } = await searchGamesPage(name, limit + 4, 0);
  return games.slice(0, limit);
}
