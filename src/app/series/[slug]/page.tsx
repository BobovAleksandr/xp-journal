import styles from "./page.module.scss";
import getGamesByCollection from "@/shared/api/toIgdb/getGamesByCollection";
import PageSection from "@/shared/components/PageSection/PageSection";
import { H1 } from "@/shared/components/Typography/Typography";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import { notFound } from "next/navigation";
import { convertUrlToFilter, getIgdbFilters, matchesName } from "@/features/GamesFilter/actions/convertParams";
import BackButton from "@/shared/components/BackButton/BackButton";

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
      <BackButton />
      <H1>{`Игры серии ${collection.name}`}</H1>
      <PageSection>
        <ul className={styles.games_list}>
          {collection.games
            .filter((game) => matchesName(game.name, filters.name))
            .map((game) => (
            <li key={game.id}>
              <GameCard
                gameId={game.id}
                name={game.name}
                slug={game.slug}
                cover={game.cover?.imageId}
              />
            </li>
          ))}
        </ul>
      </PageSection>
    </>
  );
}
