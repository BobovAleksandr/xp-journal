import PageHeadingSkeleton from "@/shared/components/PageHeadingSkeleton/PageHeadingSkeleton";
import styles from "./GamePageSkeleton.module.scss";

const FACTS_COUNT = 5;
const SUMMARY_LINES = 4;

// Повторяет раскладку страницы игры: заголовок со стрелкой и плашкой, обложка и описание
const GamePageSkeleton = () => {
  return (
    <div data-testid="game-page-skeleton" aria-busy="true" aria-label="Загрузка игры">
      <PageHeadingSkeleton chips={1} />

      <section className={styles.content}>
        <span className={styles.cover} />
        <div className={styles.info}>
          <div className={styles.facts}>
            {Array.from({ length: FACTS_COUNT }, (_, i) => (
              <span key={i} className={styles.fact} />
            ))}
          </div>
          <div className={styles.summary}>
            {Array.from({ length: SUMMARY_LINES }, (_, i) => (
              <span key={i} className={styles.summary_line} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default GamePageSkeleton;
