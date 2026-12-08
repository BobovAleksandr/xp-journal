import PageSection from "@/shared/components/PageSection/PageSection";
import { GamesRailCardsSkeleton } from "@/widgets/GamesRail/GamesRailSkeleton";
import styles from "./TodayReleasesSkeleton.module.scss";

const TodayReleasesSkeleton = () => (
  <PageSection heading="Выходит сегодня">
    <div className={styles.hero} aria-busy="true" aria-label="Загрузка релизов на сегодня" />
    <span className={styles.subheading} />
    <GamesRailCardsSkeleton label="Загрузка списка релизов" />
  </PageSection>
);

export default TodayReleasesSkeleton;
