import type { Metadata } from "next";
import styles from "./page.module.scss";
import searchGamesByName from "@/shared/api/toIgdb/searchGamesByName";
import SearchResults from "./SearchResults";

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
  const found = await searchGamesByName(query, PAGE_SIZE + 1, 0);
  const games = found.slice(0, PAGE_SIZE);

  return (
    <>
      <h1 className={styles.title}>
        Результаты по запросу <span className={styles.query}>«{query}»</span>
      </h1>

      {games.length === 0 ? (
        <p className={styles.empty}>Ничего не найдено.</p>
      ) : (
        <SearchResults
          key={query}
          query={query}
          pageSize={PAGE_SIZE}
          initialGames={games}
          initialHasMore={found.length > PAGE_SIZE}
        />
      )}
    </>
  );
}
