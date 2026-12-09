import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders, isValidSlug } from "./igdb";
import {
  TClientCompanyGame,
  TIgdbCompanyGame,
} from "@/entities/company/types";

type TIgdbInvolvedCompany = {
  game?: TIgdbCompanyGame;
  developer: boolean;
  publisher: boolean;
};

export default async function getGamesByCompany(
  companySlug: string
): Promise<TClientCompanyGame[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`company-games:${companySlug}`);

  try {
    if (!isValidSlug(companySlug)) return [];

    const response = await fetch(`${BASE_URL}${ENDPOINTS.COMPANIES}`, {
      method: "POST",
      headers: await getIgdbHeaders(),
      body: `
        fields game.id, game.slug, game.name, game.cover.image_id, game.game_type, game.first_release_date, game.genres, game.platforms, game.collections.name, game.collections.slug, developer, publisher;
        where company.slug = "${companySlug}" & game != null;
        limit 500;
      `,
    });

    if (!response.ok) {
      throw new Error("Ошибка получения игр компании");
    }

    const rows: TIgdbInvolvedCompany[] = await response.json();

    // Одна игра может прийти несколькими записями (разные роли) — склеиваем роли
    const games = new Map<number, TClientCompanyGame>();

    for (const { game, developer, publisher } of rows) {
      if (!game) continue;

      const existing = games.get(game.id);

      if (existing) {
        existing.developer ||= developer;
        existing.publisher ||= publisher;
        continue;
      }

      games.set(game.id, {
        id: game.id,
        slug: game.slug,
        name: game.name,
        cover: game.cover
          ? { id: game.cover.id, imageId: game.cover.image_id }
          : undefined,
        game_type: game.game_type,
        first_release_date: game.first_release_date,
        genres: game.genres,
        platforms: game.platforms,
        series: game.collections ?? [],
        developer,
        publisher,
      });
    }

    return [...games.values()];
  } catch (error) {
    throw new Error(
      `Ошибка получения игр компании: ${(error as Error).message}`
    );
  }
}
