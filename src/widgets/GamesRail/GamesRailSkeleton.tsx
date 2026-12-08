import PageSection from "@/shared/components/PageSection/PageSection";
import styles from "./GamesRailSkeleton.module.scss";

type GamesRailSkeletonProps = {
  label: string;
  // Если передан, рисуем настоящий заголовок блока, а скелетон только на месте карточек
  heading?: string;
};

export const GamesRailCardsSkeleton = ({ label }: { label: string }) => (
  <ul className={styles.rail} aria-busy="true" aria-label={label}>
    {Array.from({ length: 6 }, (_, i) => (
      <li key={i} className={styles.card} />
    ))}
  </ul>
);

const GamesRailSkeleton = ({ label, heading }: GamesRailSkeletonProps) => (
  <PageSection heading={heading}>
    <GamesRailCardsSkeleton label={label} />
  </PageSection>
);

export default GamesRailSkeleton;
