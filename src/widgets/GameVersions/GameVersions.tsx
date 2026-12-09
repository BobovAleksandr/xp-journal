import getGameVersions from "@/shared/api/toIgdb/getGameVersions";
import PageSection from "@/shared/components/PageSection/PageSection";
import GamesRail from "@/widgets/GamesRail/GamesRail";
import type { TGameVersionKind } from "@/entities/game/model/types";

type GameVersionsProps = {
  gameId: number;
};

const KIND_TITLES: Record<TGameVersionKind, string> = {
  original: "Оригинал",
  remake: "Ремейк",
  remaster: "Ремастер",
  port: "Порт",
};

// Оригинал, ремейки, ремастеры и порты: помогает выбрать, какую версию проходить
const GameVersions = async ({ gameId }: GameVersionsProps) => {
  const versions = await getGameVersions(gameId);

  if (versions.length === 0) return null;

  return (
    <PageSection heading="Другие версии">
      <GamesRail
        label="Оригинал, ремейки, ремастеры и порты"
        games={versions.map((version) => ({
          ...version,
          caption: version.releaseDate
            ? `${KIND_TITLES[version.kind]} · ${new Date(version.releaseDate * 1000).getUTCFullYear()}`
            : KIND_TITLES[version.kind],
        }))}
      />
    </PageSection>
  );
};

export default GameVersions;
