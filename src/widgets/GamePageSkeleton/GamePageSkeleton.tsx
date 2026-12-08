import BackButton from "@/shared/components/BackButton/BackButton";
import styles from "./GamePageSkeleton.module.scss";

const FACTS_COUNT = 5;
const SUMMARY_LINES = 4;

// Повторяет раскладку страницы игры: Назад, заголовок с чипсами, обложка и описание
const GamePageSkeleton = () => {
  return (
    <div data-testid="game-page-skeleton" aria-busy="true" aria-label="Загрузка игры">
      <BackButton />

      <section className={styles.title}>
        <span className={styles.title_name} />
        <div className={styles.chips}>
          <span className={styles.chip} />
          <span className={styles.chip} />
        </div>
      </section>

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
