import styles from "./GamesListSkeleton.module.scss";

const TABS_COUNT = 6;
const CARDS_COUNT = 12;

const GamesListSkeleton = () => {
  return (
    <section className={styles.games} aria-busy="true" aria-label="Загрузка игр">
      <div className={styles.tabs}>
        {Array.from({ length: TABS_COUNT }, (_, i) => (
          <span key={i} className={styles.tab} />
        ))}
      </div>

      <ul className={styles.gamesList}>
        {Array.from({ length: CARDS_COUNT }, (_, i) => (
          <li key={i} className={styles.card} />
        ))}
      </ul>
    </section>
  );
};

export default GamesListSkeleton;
