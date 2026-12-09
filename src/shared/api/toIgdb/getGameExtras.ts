import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type {
  TGameVersion,
  TGameVersionKind,
  TSeriesGame,
  TTimeToBeat,
} from "@/entities/game/model/types";
import { isValidSlug } from "./igdb";
import {
  igdbMultiQuery,
  RELEASE_GAME_TYPES,
  toClientGame,
  type TIgdbReleaseGame,
} from "./releases";

type TIgdbVersions = {
  remakes?: TIgdbReleaseGame[];
  remasters?: TIgdbReleaseGame[];
  ports?: TIgdbReleaseGame[];
};

export type TGameExtras = {
  timeToBeat: TTimeToBeat | null;
  series: TSeriesGame[];
  versions: TGameVersion[];
};

const SERIES_LIMIT = 100;
const GAME_FIELDS = ["id", "slug", "name", "first_release_date", "cover.image_id"];

// Поля вложенных игр: remakes.id, remakes.slug, ...
const nestedFields = (relation: string) =>
  GAME_FIELDS.map((field) => `${relation}.${field}`).join(", ");

// Всё, что страница игры берёт у IGDB кроме самой игры, одним multiquery:
// время прохождения, игры серии, ремейки/ремастеры/порты и оригинал.
// IGDB считает один multiquery за один запрос (лимит 4 в секунду)
export default async function getGameExtras(
  gameId: number,
  collectionSlug?: string
): Promise<TGameExtras> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`game-extras:${gameId}`);

  const empty: TGameExtras = { timeToBeat: null, series: [], versions: [] };
  if (!Number.isInteger(gameId)) return empty;

  const withSeries = !!collectionSlug && isValidSlug(collectionSlug);

  const queries = [
    {
      endpoint: ENDPOINTS.TIME_TO_BEAT,
      name: "timeToBeat",
      body: `fields hastily, normally, completely; where game_id = ${gameId}; limit 1;`,
    },
    {
      endpoint: ENDPOINTS.GAMES,
      name: "own",
      body: `fields ${nestedFields("remakes")}, ${nestedFields("remasters")}, ${nestedFields("ports")};
             where id = ${gameId}; limit 1;`,
    },
    {
      // IGDB хранит ссылку только на оригинале, поэтому оригинал ищем обратным запросом
      endpoint: ENDPOINTS.GAMES,
      name: "originals",
      body: `fields ${GAME_FIELDS.join(", ")};
             where remakes = (${gameId}) | remasters = (${gameId}) | ports = (${gameId});
             limit 10;`,
    },
    ...(withSeries
      ? [
          {
            endpoint: ENDPOINTS.GAMES,
            name: "series",
            // Только полноценные части, без DLC, модов и сборников
            body: `fields ${GAME_FIELDS.join(", ")};
                   where collections.slug = "${collectionSlug}" & game_type = ${RELEASE_GAME_TYPES};
                   sort first_release_date asc; limit ${SERIES_LIMIT};`,
          },
        ]
      : []),
  ];

  const result = await igdbMultiQuery(queries);

  const time = (result.timeToBeat as TTimeToBeat[] | undefined)?.[0];
  const timeToBeat =
    time && (time.hastily || time.normally || time.completely)
      ? { hastily: time.hastily, normally: time.normally, completely: time.completely }
      : null;

  const series = ((result.series as TIgdbReleaseGame[] | undefined) ?? []).map((game) => ({
    ...toClientGame(game),
    releaseDate: game.first_release_date,
  }));

  const own = (result.own as TIgdbVersions[] | undefined)?.[0];
  const versionsMap = new Map<number, TGameVersion>();
  const add = (games: TIgdbReleaseGame[] | undefined, kind: TGameVersionKind) =>
    games?.forEach((game) => {
      if (game.id === gameId || versionsMap.has(game.id)) return;
      versionsMap.set(game.id, { ...toClientGame(game), releaseDate: game.first_release_date, kind });
    });

  add(result.originals as TIgdbReleaseGame[] | undefined, "original");
  add(own?.remakes, "remake");
  add(own?.remasters, "remaster");
  add(own?.ports, "port");

  const versions = [...versionsMap.values()].sort(
    (a, b) => (a.releaseDate ?? Infinity) - (b.releaseDate ?? Infinity)
  );

  return { timeToBeat, series, versions };
}
