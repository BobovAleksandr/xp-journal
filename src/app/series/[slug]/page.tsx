import styles from "./page.module.scss";
import getGamesByCollection from "@/shared/api/toIgdb/getGamesByCollection";
import PageSection from "@/shared/components/PageSection/PageSection";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import { notFound } from "next/navigation";
import { convertUrlToFilter, getIgdbFilters, matchesName } from "@/features/GamesFilter/actions/convertParams";
import { sortByReleaseDateDesc } from "@/shared/utils/sortByReleaseDate";
import PageHeading from "@/shared/components/PageHeading/PageHeading";

type GamePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SeriesPage({ params, searchParams }: GamePageProps) {
  const { slug } = await params;
  const filters = convertUrlToFilter(await searchParams);
  const collection = await getGamesByCollection(slug, getIgdbFilters(filters));

  if (!collection) {
    notFound();
  }

  return (
    <>
      <PageHeading>{`Игры серии ${collection.name}`}</PageHeading>
      <PageSection>
        <ul className={styles.games_list}>
          {sortByReleaseDateDesc(
            collection.games.filter((game) => matchesName(game.name, filters.name)),
            (game) => game.releaseDate
          ).map((game) => (
            <li key={game.id}>
              <GameCard
                gameId={game.id}
                name={game.name}
                slug={game.slug}
                cover={game.cover?.imageId}
                releaseDate={game.releaseDate}
              />
            </li>
          ))}
        </ul>
      </PageSection>
    </>
  );
}
