import getUpcomingReleases from "@/shared/api/toIgdb/getUpcomingReleases";
import formatReleaseDate from "@/shared/utils/formatReleaseDate";
import PageSection from "@/shared/components/PageSection/PageSection";
import GamesRail from "@/widgets/GamesRail/GamesRail";

// Самые ожидаемые релизы ближайших двух месяцев по дате выхода
const UpcomingReleases = async () => {
  const games = await getUpcomingReleases();

  if (games.length === 0) return null;

  return (
    <PageSection heading="Ближайшие релизы">
      <GamesRail
        label="Ближайшие релизы"
        games={games.map((game) => ({
          ...game,
          caption: game.releaseDate ? formatReleaseDate(game.releaseDate) : undefined,
        }))}
      />
    </PageSection>
  );
};

export default UpcomingReleases;
