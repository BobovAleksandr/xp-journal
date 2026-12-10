import PageHeadingSkeleton from "@/shared/components/PageHeadingSkeleton/PageHeadingSkeleton";
import styles from "./CompanyPageSkeleton.module.scss";

const FACTS_COUNT = 3;
const CARDS_COUNT = 8;

// Повторяет раскладку страницы компании: заголовок, логотип с фактами и сетка карточек игр
const CompanyPageSkeleton = () => {
  return (
    <div data-testid="company-page-skeleton" aria-busy="true" aria-label="Загрузка компании">
      <PageHeadingSkeleton />

      <section className={styles.section}>
        <div className={styles.info}>
          <span className={styles.logo} />
          <div className={styles.facts}>
            {Array.from({ length: FACTS_COUNT }, (_, i) => (
              <span key={i} className={styles.fact} />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <span className={styles.heading} />
        <ul className={styles.games_list}>
          {Array.from({ length: CARDS_COUNT }, (_, i) => (
            <li key={i} className={styles.card} />
          ))}
        </ul>
      </section>
    </div>
  );
};

export default CompanyPageSkeleton;
