import styles from "./PageHeadingSkeleton.module.scss";

type PageHeadingSkeletonProps = {
  // Сколько плашек справа от названия
  chips?: number;
};

// Повторяет размеры PageHeading: стрелка, название, плашки
const PageHeadingSkeleton = ({ chips = 0 }: PageHeadingSkeletonProps) => {
  return (
    <div className={styles.heading}>
      <span className={styles.back} />
      <span className={styles.name} />
      {Array.from({ length: chips }, (_, i) => (
        <span key={i} className={styles.chip} />
      ))}
    </div>
  );
};

export default PageHeadingSkeleton;
