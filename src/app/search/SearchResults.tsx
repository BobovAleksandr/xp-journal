"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./page.module.scss";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import Loader from "@/shared/components/Loader/Loader";
import { searchGamesPage } from "@/shared/api/toIgdb/searchGamesByName";
import { TClientSearchGame } from "@/entities/game/model/types";
import { sortByReleaseDateDesc } from "@/shared/utils/sortByReleaseDate";
import { hasMorePages } from "./pagination";

type SearchResultsProps = {
  query: string;
  pageSize: number;
  initialGames: TClientSearchGame[];
  // Смещение для следующей порции (сколько записей уже запрошено у IGDB)
  initialOffset: number;
  initialHasMore: boolean;
};

// Список результатов с подгрузкой при прокрутке.
// Родитель передаёт key={query}, поэтому при новом запросе состояние сбрасывается.
const SearchResults = ({
  query,
  pageSize,
  initialGames,
  initialOffset,
  initialHasMore,
}: SearchResultsProps) => {
  const [games, setGames] = useState(() =>
    sortByReleaseDateDesc(initialGames, (game) => game.releaseDate)
  );
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  // Счётчик загрузок: заставляет заново подписаться на наблюдатель, даже если новых игр не прибавилось
  const [loadTick, setLoadTick] = useState(0);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const offsetRef = useRef(initialOffset);

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setIsLoading(true);
    setHasError(false);

    try {
      const { games: next, rawCount } = await searchGamesPage(
        query,
        pageSize,
        offsetRef.current
      );
      // Смещение растёт на запрошенный размер порции, а не на число полученных записей
      offsetRef.current += pageSize;

      setGames((prev) => {
        const known = new Set(prev.map((game) => game.id));
        // IGDB не умеет сортировать поиск, поэтому новые сверху только внутри порции:
        // уже показанные игры не прыгают при подгрузке
        return [
          ...prev,
          ...sortByReleaseDateDesc(
            next.filter((game) => !known.has(game.id)),
            (game) => game.releaseDate
          ),
        ];
      });
      setHasMore(hasMorePages(rawCount, pageSize));
    } catch {
      setHasError(true);
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
      setLoadTick((tick) => tick + 1);
    }
  }, [query, pageSize]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || hasError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, hasError, loadMore, loadTick]);

  return (
    <>
      <ul className={styles.list}>
        {games.map((game) => (
          <li key={game.id} className={styles.item}>
            <GameCard
              gameId={game.id}
              slug={game.slug}
              cover={game.cover?.imageId}
              name={game.name}
              releaseDate={game.releaseDate}
            />
            <div className={styles.caption}>
              <span className={styles.name} title={game.name}>
                {game.name}
              </span>
              {game.releaseDate && (
                <span className={styles.year}>
                  {new Date(game.releaseDate * 1000).getFullYear()}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      {hasMore && (
        <div ref={sentinelRef} className={styles.more}>
          {isLoading && <Loader size={24} />}
          {hasError && (
            <button type="button" className={styles.retry} onClick={loadMore}>
              Не удалось загрузить. Повторить
            </button>
          )}
        </div>
      )}
    </>
  );
};

export default SearchResults;
