import Link from "next/link";
import styles from "./GameSeries.module.scss";
import { PUBLIC_ROUTES } from "@/app/constants";
import getSeriesGames from "@/shared/api/toIgdb/getSeriesGames";
import PageSection from "@/shared/components/PageSection/PageSection";
import GamesRail from "@/widgets/GamesRail/GamesRail";
import type { TCollection } from "@/entities/game/model/types";

type GameSeriesProps = {
  collection: TCollection;
  currentGameId: number;
};

const getYear = (releaseDate?: number) =>
  releaseDate ? String(new Date(releaseDate * 1000).getUTCFullYear()) : "Дата не указана";

// Части серии по порядку выхода: сразу видно, что было до этой игры и что вышло после
const GameSeries = async ({ collection, currentGameId }: GameSeriesProps) => {
  const games = await getSeriesGames(collection.slug);

  // Одна игра в серии — показывать нечего
  if (games.length < 2) return null;

  return (
    <PageSection heading={`Серия «${collection.name}»`}>
      <GamesRail
        label={`Игры серии ${collection.name}`}
        games={games.map((game) => ({
          ...game,
          caption:
            game.id === currentGameId
              ? `${getYear(game.releaseDate)} · эта игра`
              : getYear(game.releaseDate),
        }))}
      />
      <Link href={`${PUBLIC_ROUTES.COLLECTIONS}${collection.slug}`} className={styles.all}>
        Все игры серии
      </Link>
    </PageSection>
  );
};

export default GameSeries;
