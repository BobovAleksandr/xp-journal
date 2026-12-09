import { cacheLife, cacheTag } from "next/cache";
import { ENDPOINTS } from "@/app/constants";
import type { TGameVersion, TGameVersionKind } from "@/entities/game/model/types";
import { igdbPost, toClientGame, type TIgdbReleaseGame } from "./releases";

type TIgdbVersions = {
  remakes?: TIgdbReleaseGame[];
  remasters?: TIgdbReleaseGame[];
  ports?: TIgdbReleaseGame[];
};

const GAME_FIELDS = ["id", "slug", "name", "first_release_date", "cover.image_id"];

// Поля вложенных игр: remakes.id, remakes.slug, ...
const nestedFields = (relation: string) =>
  GAME_FIELDS.map((field) => `${relation}.${field}`).join(", ");

// Ремейки, ремастеры и порты игры, а если сама игра — одно из них, то и её оригинал.
// IGDB хранит ссылку только на оригинале, поэтому оригинал ищем обратным запросом
export default async function getGameVersions(gameId: number): Promise<TGameVersion[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`game-versions:${gameId}`);

  try {
    if (!Number.isInteger(gameId)) return [];

    const [own, originals] = await Promise.all([
      igdbPost<TIgdbVersions[]>(
        ENDPOINTS.GAMES,
        `fields ${nestedFields("remakes")}, ${nestedFields("remasters")}, ${nestedFields("ports")};
         where id = ${gameId};
         limit 1;`
      ),
      igdbPost<TIgdbReleaseGame[]>(
        ENDPOINTS.GAMES,
        `fields ${GAME_FIELDS.join(", ")};
         where remakes = (${gameId}) | remasters = (${gameId}) | ports = (${gameId});
         limit 10;`
      ),
    ]);

    const versions = new Map<number, TGameVersion>();
    const add = (games: TIgdbReleaseGame[] | undefined, kind: TGameVersionKind) =>
      games?.forEach((game) => {
        if (game.id === gameId || versions.has(game.id)) return;
        versions.set(game.id, {
          ...toClientGame(game),
          releaseDate: game.first_release_date,
          kind,
        });
      });

    add(originals, "original");
    add(own[0]?.remakes, "remake");
    add(own[0]?.remasters, "remaster");
    add(own[0]?.ports, "port");

    return [...versions.values()].sort(
      (a, b) => (a.releaseDate ?? Infinity) - (b.releaseDate ?? Infinity)
    );
  } catch (error) {
    throw new Error(`Не удалось загрузить версии игры: ${(error as Error).message}`);
  }
}
