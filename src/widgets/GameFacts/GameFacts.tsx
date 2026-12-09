import Fact from "@/entities/game/ui/Fact/Fact";
import styles from "./GameFacts.module.scss";
import cn from "classnames";
import {
  TCompany,
  TCollection,
  TPltaform,
  TGenre,
  TTimeToBeat,
} from "@/entities/game/model/types";
import { GENRES, PLATFORMS } from "@/entities/game/model/constants";
import TimeToBeat from "@/entities/game/ui/TimeToBeat/TimeToBeat";
import convertDate from "@/shared/utils/convertDate";
import { PUBLIC_ROUTES } from "@/app/constants";

type GameFactsProps = {
  className?: string;
  releaseDate?: number;
  developers?: TCompany[];
  publishers?: TCompany[];
  collection?: TCollection;
  isReleased: boolean;
  daysToRelease?: number;
  platforms: TPltaform[];
  genres: TGenre[];
  timeToBeat?: TTimeToBeat | null;
};

const GameFacts = ({
  releaseDate,
  developers,
  publishers,
  collection,
  className,
  isReleased,
  daysToRelease,
  platforms,
  genres,
  timeToBeat,
}: GameFactsProps) => {

  const developersLinks = developers?.map((dev) => ({
    children: dev.name,
    href: `${PUBLIC_ROUTES.COMPANIES}${dev.slug}`,
    variant: "internal" as const,
  }));

  const publishersLinks = publishers?.map((pub) => ({
    children: pub.name,
    href: `${PUBLIC_ROUTES.COMPANIES}${pub.slug}`,
    variant: "internal" as const,
  }));

  const shouldShowDevelopers = developers && developers.length > 0 && developersLinks && developersLinks.length > 0;
  const shouldShowPublishers = publishers && publishers.length > 0 && publishersLinks && publishersLinks.length > 0;

  // Названия по-русски из справочников фильтра; для редких жанров и платформ остаётся название IGDB
  const genresStringArray = genres?.map(
    (genre) => GENRES[String(genre.id) as keyof typeof GENRES] ?? genre.name
  )
  const platformsStringArray = platforms?.map(
    (platform) => PLATFORMS[String(platform.id) as keyof typeof PLATFORMS] ?? platform.name
  )

  return (
    <div className={cn(styles.facts, className)}>
      <ul className={styles.facts_group}>
        {releaseDate && (
          <Fact
            variant="text"
            title="Дата выхода"
            content={convertDate(releaseDate)}
          />
        )}
        {daysToRelease && !isReleased && (
          <Fact
            variant="text"
            title="Дней до выхода"
            content={String(daysToRelease)}
          />
        )}

        {shouldShowDevelopers && (
          <Fact
            variant="link"
            title={developersLinks.length > 1 ? "Разработчики" : "Разработчик"}
            content={developersLinks}
          />
        )}

        {shouldShowPublishers && (
          <Fact
            variant="link"
            title={publishersLinks.length > 1 ? "Издатели" : "Издатель"}
            content={publishersLinks}
          />
        )}

        {collection && (
          <Fact
            variant="link"
            title="Серия"
            content={{
              children: collection.name,
              href: `${PUBLIC_ROUTES.COLLECTIONS}${collection.slug}`,
              variant: "internal",
            }}
          />
        )}
      </ul>

      
        <ul className={cn(styles.facts_group, styles.facts_group__second)}>

        {platforms && platformsStringArray && (
          <Fact
            variant="text"
            title={platformsStringArray.length > 1 ? "Платформы" : "Платформа"}
            content={platformsStringArray.join(", ")}
          />
        )}

        {genres && genresStringArray && (
          <Fact
            variant="text"
            title={genresStringArray.length > 1 ? "Жанры" : "Жанр"}
            content={genresStringArray.join(", ")}
          />
        )}

        {timeToBeat && (
          <Fact
            variant="node"
            title="Время прохождения"
            content={<TimeToBeat time={timeToBeat} />}
          />
        )}

      </ul>
    </div>
  );
};

export default GameFacts;
