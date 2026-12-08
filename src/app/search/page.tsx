import type { Metadata } from "next";
import styles from "./page.module.scss";
import { searchGamesPage } from "@/shared/api/toIgdb/searchGamesByName";
import SearchResults from "./SearchResults";
import { hasMorePages } from "./pagination";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
  return { title: q ? `Поиск: ${q} — XP Journal` : "Поиск — XP Journal" };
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
