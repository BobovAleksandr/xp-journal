import type { Metadata } from "next";
import styles from "./page.module.scss";
import { searchGamesPage } from "@/shared/api/toIgdb/searchGamesByName";
import SearchResults from "./SearchResults";
import { hasMorePages } from "./pagination";
import { truncate } from "@/shared/utils/pageMetadata";

const PAGE_SIZE = 24;

type SearchPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const getFirst = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const q = getFirst((await searchParams).q)?.trim();
  return q
    ? {
        title: `Поиск: ${q}`,
        description: truncate(`Результаты поиска игр по запросу «${q}»: обложки, годы выхода и переход на страницу игры.`),
      }
    : {
        title: "Поиск игр",
        description: "Найдите игру по названию, чтобы посмотреть дату выхода, платформы, время прохождения и отметить прохождение.",
      };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = getFirst(params.q)?.trim() ?? "";

  if (!query) {
    return (
      <>
        <h1 className={styles.title}>Поиск</h1>
        <p className={styles.empty}>Введите название игры в строке поиска.</p>
      </>
    );
  }

  // Первая порция грузится на сервере, остальное подгружается при прокрутке
  const { games, rawCount } = await searchGamesPage(query, PAGE_SIZE, 0);
  const hasMore = hasMorePages(rawCount, PAGE_SIZE);

  return (
    <>
      <h1 className={styles.title}>
        Результаты по запросу <span className={styles.query}>«{query}»</span>
      </h1>

      {games.length === 0 && !hasMore ? (
        <p className={styles.empty}>Ничего не найдено.</p>
      ) : (
        <SearchResults
          key={query}
          query={query}
          pageSize={PAGE_SIZE}
          initialGames={games}
          initialOffset={PAGE_SIZE}
          initialHasMore={hasMore}
        />
      )}
    </>
  );
}
