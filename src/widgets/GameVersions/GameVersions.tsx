import PageSection from "@/shared/components/PageSection/PageSection";
import GamesRail from "@/widgets/GamesRail/GamesRail";
import type { TGameVersion, TGameVersionKind } from "@/entities/game/model/types";

type GameVersionsProps = {
  versions: TGameVersion[];
};

const KIND_TITLES: Record<TGameVersionKind, string> = {
  original: "Оригинал",
  remake: "Ремейк",
  remaster: "Ремастер",
  port: "Порт",
};

// Оригинал, ремейки, ремастеры и порты: помогает выбрать, какую версию проходить
const GameVersions = ({ versions }: GameVersionsProps) => {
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
