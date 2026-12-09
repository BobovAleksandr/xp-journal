import GameCover from "@/entities/game/ui/GameCover/GameCover";
import styles from "./GameInfo.module.scss";
import cn from "classnames";
import GameFacts from "../GameFacts/GameFacts";
import {
  TClientImage,
  TCompany,
  TWebsite,
  TPltaform,
  TGenre,
  TTimeToBeat,
} from "@/entities/game/model/types";
import GameSiteLinks from "../GameSiteLinks/GameSiteLinks";
import { Suspense } from "react";
import GameUserControls from "./GameUserControls";
import GameUserControlsFallback from "./GameUserControlsFallback";
import ExpandableText from "@/shared/components/ExpandableText/ExpandableText";

type GameInfoProps = {
  id: number;
  className?: string;
  cover?: TClientImage;
  name: string;
  releaseDate?: number;
  developers?: TCompany[];
  publishers?: TCompany[];
  websites?: TWebsite[];
  isReleased: boolean;
  daysToRelease?: number;
  platforms: TPltaform[];
  platformReleases?: Record<string, number>;
  genres: TGenre[];
  summary?: string;
  timeToBeat?: TTimeToBeat | null;
};

const GameInfo = ({
  cover,
  name,
  releaseDate,
  developers,
  publishers,
  className,
  websites,
  id,
  isReleased,
  daysToRelease,
  platforms,
  platformReleases,
  genres,
  summary,
  timeToBeat,
}: GameInfoProps) => {
  return (
    <section className={cn(styles.game_content, className)}>
      <GameCover cover={cover?.imageId} name={name} variant="gamePage" />
      <div className={styles.game_info}>
        <GameFacts
          releaseDate={releaseDate}
          isReleased={isReleased}
          daysToRelease={daysToRelease}
          developers={developers}
          publishers={publishers}
          platforms={platforms}
          platformReleases={platformReleases}
          genres={genres}
          timeToBeat={timeToBeat}
        />
        {summary && (
          <ExpandableText className={styles.game_summary}>{summary}</ExpandableText>
        )}
        <div className={styles.game_interactives}>
          <Suspense
            fallback={<GameUserControlsFallback id={id} isReleased={isReleased} />}
          >
            <GameUserControls id={id} isReleased={isReleased} />
          </Suspense>
          {websites && websites.length > 0 && (
            <GameSiteLinks
              gameSites={websites}
              className={styles.game_websites}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default GameInfo;
