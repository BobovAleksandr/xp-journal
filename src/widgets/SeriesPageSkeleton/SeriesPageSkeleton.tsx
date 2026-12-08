import BackButton from "@/shared/components/BackButton/BackButton";
import styles from "./SeriesPageSkeleton.module.scss";

const CARDS_COUNT = 8;

const SeriesPageSkeleton = () => {
  return (
    <div data-testid="series-page-skeleton" aria-busy="true" aria-label="Загрузка серии">
      <BackButton />
      <span className={styles.title} />
      <ul className={styles.games_list}>
        {Array.from({ length: CARDS_COUNT }, (_, i) => (
          <li key={i} className={styles.card} />
        ))}
      </ul>
    </div>
  );
};

export default SeriesPageSkeleton;
