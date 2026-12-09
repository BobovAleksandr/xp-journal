import { ENDPOINTS } from "@/app/constants";
import { igdbPost } from "./releases";

// Дата первого релиза игры (unix-время). Если даты нет — undefined (дата не объявлена),
// если IGDB недоступен — null, чтобы вызывающий код не принимал решение вслепую
export default async function getFirstReleaseDate(gameId: number): Promise<number | undefined | null> {
  try {
    const [game] = await igdbPost<{ first_release_date?: number }[]>(
      ENDPOINTS.GAMES,
      `fields first_release_date; where id = ${Math.trunc(gameId)}; limit 1;`
    );
    return game?.first_release_date;
  } catch {
    return null;
  }
}
