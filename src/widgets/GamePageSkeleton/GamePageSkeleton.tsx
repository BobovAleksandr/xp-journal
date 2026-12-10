import PageHeadingSkeleton from "@/shared/components/PageHeadingSkeleton/PageHeadingSkeleton";
import GameUserControlsSkeleton from "@/widgets/GameInfo/GameUserControlsSkeleton";
import styles from "./GamePageSkeleton.module.scss";

// Факты идут двумя колонками, как в GameFacts: слева основное, справа платформы, жанры, время и ссылки
const FACT_COLUMNS = [3, 4];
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
            {FACT_COLUMNS.map((count, column) => (
              <div key={column} className={column ? styles.facts_group__second : styles.facts_group}>
                {Array.from({ length: count }, (_, i) => (
                  <div key={i} className={styles.fact}>
                    <span className={styles.fact_label} />
                    <span className={styles.fact_value} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className={styles.summary}>
            {Array.from({ length: SUMMARY_LINES }, (_, i) => (
              <span key={i} className={styles.summary_line} />
            ))}
          </div>
          <GameUserControlsSkeleton isReleased />
        </div>
      </section>
    </div>
  );
};

export default GamePageSkeleton;
