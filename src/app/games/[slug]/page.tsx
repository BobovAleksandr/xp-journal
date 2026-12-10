import type { Metadata } from "next";
import { gameDescription, gameTitle } from "@/shared/utils/pageMetadata";
import getGameBySlug from "@/shared/api/toIgdb/getGameBySlug";
import GameInfo from "@/widgets/GameInfo/GameInfo";
import GameTitle from "@/widgets/GameTitle/GameTitle";
import {
  WEBSITE_TYPE,
} from "@/entities/game/model/constants";
import calculateDaysToRelease from "@/shared/utils/calculateDaysToRelease";
import { TCompany } from "@/entities/game/model/types";
import Expansions from "@/widgets/Expansions/Expansions";
import { notFound } from "next/navigation";
import Screenshots from "@/widgets/Screenshots/Screenshots";
import Videos from "@/widgets/Videos/Videos";
import getGameExtras from "@/shared/api/toIgdb/getGameExtras";
import GameSeries from "@/widgets/GameSeries/GameSeries";
import GameVersions from "@/widgets/GameVersions/GameVersions";

type GamePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) return { title: "Игра не найдена" };

  return { title: gameTitle(game), description: gameDescription(game) };
}

export default async function GamePage({ params }: GamePageProps) {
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
    platformReleases,
    expansions,
    screenshots,
    videos,
    summary,
  } = game;

  // Побочные данные: если IGDB не ответил, страница игры остаётся целой
  const { timeToBeat, series, versions } = await getGameExtras(id, collection?.slug).catch(() => ({
    timeToBeat: null,
    series: [],
    versions: [],
  }));

  const publishers: TCompany[] = companies ? companies.filter((c) => c.publisher).map((c) => c.company) : [];
  const developers: TCompany[] = companies ? companies.filter((c) => c.developer).map((c) => c.company) : [];
  const filteredWebsites = websites?.filter((site) => site.type && WEBSITE_TYPE[site.type]).sort((a, b) => Number(a.type!) - Number(b.type!));

  const releaseStatus = releaseDate ? await calculateDaysToRelease(releaseDate) : null;
  const isReleased = releaseStatus?.isReleased || false;
  const daysToRelease = releaseStatus?.daysToRelease || undefined;
  const sortedExpansions = expansions?.sort((a, b) => a.releaseDate! - b.releaseDate!) || [];

  return (
    <>
      <GameTitle name={name} gameType={gameType} gameStatus={gameStatus} />
      
      <GameInfo
        genres={genres}
        platforms={platforms}
        platformReleases={platformReleases}
        cover={cover}
        name={name}
        releaseDate={releaseDate}
        developers={developers}
        publishers={publishers}
        websites={filteredWebsites}
        id={id}
        isReleased={isReleased}
        daysToRelease={daysToRelease}
        summary={summary}
        timeToBeat={timeToBeat}
      />

      {expansions && 
        <Expansions expansions={sortedExpansions}
      />}

      {collection && <GameSeries collection={collection} currentGameId={id} games={series} />}

      <GameVersions versions={versions} />

      {screenshots && screenshots.length > 0 && 
        <Screenshots slug={slug} screenshots={screenshots} gameName={name}
      />}

      {videos && videos.length > 0 && 
        <Videos videos={videos} 
      />}

    </>
  );
}
