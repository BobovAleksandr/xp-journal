import type { Metadata } from "next";
import { gameDescription, gameTitle } from "@/shared/utils/pageMetadata";
import getGameBySlug from "@/shared/api/toIgdb/getGameBySlug";
import GameHero from "@/widgets/GameHero/GameHero";
import { WEBSITE_TYPE } from "@/entities/game/model/constants";
import calculateDaysToRelease from "@/shared/utils/calculateDaysToRelease";
import { TCompany } from "@/entities/game/model/types";
import Expansions from "@/widgets/Expansions/Expansions";
import { notFound } from "next/navigation";
import Screenshots from "@/widgets/Screenshots/Screenshots";
import Videos from "@/widgets/Videos/Videos";

// Экспериментальная версия страницы игры (/games/<slug>/v2). Старая страница не затронута.
type GamePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) return { title: "Игра не найдена" };

  // Экспериментальная версия страницы: в поиск не нужна, чтобы не дублировать основную
  return { title: gameTitle(game), description: gameDescription(game), robots: { index: false } };
}

export default async function GamePageV2({ params }: GamePageProps) {
  const { slug } = await params;

  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const {
    id,
    gameType,
    gameStatus,
    name,
    cover,
    releaseDate,
    companies,
    collection,
    websites,
    genres,
    platforms,
    expansions,
    screenshots,
    videos,
    summary,
  } = game;

  const publishers: TCompany[] = companies
    ? companies.filter((c) => c.publisher).map((c) => c.company)
    : [];
  const developers: TCompany[] = companies
    ? companies.filter((c) => c.developer).map((c) => c.company)
    : [];
  const filteredWebsites = websites
    ?.filter((site) => site.type && WEBSITE_TYPE[site.type])
    .sort((a, b) => Number(a.type!) - Number(b.type!));

  const releaseStatus = releaseDate ? await calculateDaysToRelease(releaseDate) : null;
  const isReleased = releaseStatus?.isReleased || false;
  const daysToRelease = releaseStatus?.daysToRelease || undefined;
  const sortedExpansions =
    expansions?.sort((a, b) => a.releaseDate! - b.releaseDate!) || [];

  return (
    <>
      <GameHero
        id={id}
        name={name}
        cover={cover}
        gameType={gameType}
        gameStatus={gameStatus}
        releaseDate={releaseDate}
        isReleased={isReleased}
        daysToRelease={daysToRelease}
        developers={developers}
        publishers={publishers}
        collection={collection}
        platforms={platforms}
        genres={genres}
        websites={filteredWebsites}
        summary={summary}
      />

      {expansions && <Expansions expansions={sortedExpansions} />}

      {screenshots && screenshots.length > 0 && (
        <Screenshots slug={slug} screenshots={screenshots} gameName={name} />
      )}

      {videos && videos.length > 0 && <Videos videos={videos} />}
    </>
  );
}
