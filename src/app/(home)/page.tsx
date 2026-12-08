import { Suspense } from "react";
import TodayReleases from "@/widgets/TodayReleases/TodayReleases";
import TodayReleasesSkeleton from "@/widgets/TodayReleases/TodayReleasesSkeleton";
import UpcomingReleases from "@/widgets/UpcomingReleases/UpcomingReleases";
import SimilarGames from "@/widgets/SimilarGames/SimilarGames";
import GamesRailSkeleton from "@/widgets/GamesRail/GamesRailSkeleton";

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<TodayReleasesSkeleton />}>
        <TodayReleases />
      </Suspense>
      <Suspense
        fallback={<GamesRailSkeleton heading="Ближайшие релизы" label="Загрузка ближайших релизов" />}
      >
        <UpcomingReleases />
      </Suspense>
      <Suspense
        fallback={
          <GamesRailSkeleton
            heading="Похоже на ваши любимые"
            label="Загрузка рекомендаций"
          />
        }
      >
        <SimilarGames />
      </Suspense>
    </>
  );
}
