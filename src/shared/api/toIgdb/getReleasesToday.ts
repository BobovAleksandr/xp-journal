import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import { GENRES, PLATFORMS, type TGenre, type TPlatform } from "@/entities/game/model/filterOptions";
import type { THeroGame, TTodayReleases } from "@/entities/game/model/types";
import {
  DAY,
  RELEASE_GAME_TYPES,
  getUtcDayStart,
  getWantToPlayScores,
  igdbPost,
  toClientGame,
  type TIgdbReleaseGame,
} from "./releases";

const OTHERS_LIMIT = 12;

type TIgdbTodayGame = TIgdbReleaseGame & {
  summary?: string;
  genres?: number[];
  platforms?: number[];
  screenshots?: { image_id: string }[];
  involved_companies?: { developer: boolean; company: { name: string } }[];
};

// Игры, которые выходят сегодня. Самая ожидаемая (по «Want to Play» IGDB, затем по hypes) — главная игра дня
export default async function getReleasesToday(): Promise<TTodayReleases> {
  "use cache";
  cacheLife("hours");
  cacheTag("releases-today");

  try {
    const dayStart = getUtcDayStart();

    const games = await igdbPost<TIgdbTodayGame[]>(
      ENDPOINTS.GAMES,
      `fields id, slug, name, hypes, first_release_date, cover.image_id, summary, genres, platforms,
              screenshots.image_id, involved_companies.developer, involved_companies.company.name;
       where first_release_date >= ${dayStart} & first_release_date < ${dayStart + DAY}
         & game_type = ${RELEASE_GAME_TYPES} & cover != null;
       limit 200;`
    );

    if (games.length === 0) return { hero: null, others: [] };

    const wantToPlay = await getWantToPlayScores(games.map((game) => game.id));

    const ranked = [...games].sort(
      (a, b) =>
        (wantToPlay.get(b.id) ?? 0) - (wantToPlay.get(a.id) ?? 0) ||
        (b.hypes ?? 0) - (a.hypes ?? 0)
    );

    const [top, ...rest] = ranked;

    const hero: THeroGame = {
      ...toClientGame(top),
      releaseDate: top.first_release_date,
      screenshot: top.screenshots?.[0]?.image_id,
      summary: top.summary,
      genres: (top.genres ?? []).map((id) => GENRES[String(id) as TGenre]).filter(Boolean),
      platforms: (top.platforms ?? []).map((id) => PLATFORMS[String(id) as TPlatform]).filter(Boolean),
      developers: (top.involved_companies ?? [])
        .filter((item) => item.developer)
        .map((item) => item.company.name),
    };

    return {
      hero,
      others: rest.slice(0, OTHERS_LIMIT).map((game) => ({
        ...toClientGame(game),
        releaseDate: game.first_release_date,
      })),
    };
  } catch (error) {
    throw new Error(`Не удалось загрузить релизы на сегодня: ${(error as Error).message}`);
  }
}
