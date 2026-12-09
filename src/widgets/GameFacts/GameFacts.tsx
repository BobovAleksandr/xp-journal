import Fact from "@/entities/game/ui/Fact/Fact";
import styles from "./GameFacts.module.scss";
import cn from "classnames";
import {
  TCompany,
  TPltaform,
  TGenre,
  TTimeToBeat,
  TWebsite,
} from "@/entities/game/model/types";
import { GENRES } from "@/entities/game/model/constants";
import TimeToBeat from "@/entities/game/ui/TimeToBeat/TimeToBeat";
import convertDate from "@/shared/utils/convertDate";
import GameSiteLinks from "../GameSiteLinks/GameSiteLinks";
import PlatformIcons from "@/entities/game/ui/PlatformIcons/PlatformIcons";
import { PUBLIC_ROUTES } from "@/app/constants";

type GameFactsProps = {
  className?: string;
  releaseDate?: number;
  developers?: TCompany[];
  publishers?: TCompany[];
  isReleased: boolean;
  daysToRelease?: number;
  platforms: TPltaform[];
  platformReleases?: Record<string, number>;
  genres: TGenre[];
  timeToBeat?: TTimeToBeat | null;
  websites?: TWebsite[];
};

const GameFacts = ({
  releaseDate,
  developers,
  publishers,
  className,
  isReleased,
  daysToRelease,
  platforms,
  platformReleases,
  genres,
  timeToBeat,
  websites,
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
  // Один и тот же состав разработчиков и издателей (Capcom и Capcom) показываем одной строкой
  const isSameCompanies =
    !!developers?.length &&
    developers.length === publishers?.length &&
    developers.every((dev) => publishers.some((pub) => pub.slug === dev.slug));

  const shouldShowPublishers = !isSameCompanies && publishers && publishers.length > 0 && publishersLinks && publishersLinks.length > 0;

  // Названия жанров по-русски из справочника фильтра; для редких остаётся название IGDB
  const genresStringArray = genres?.map(
    (genre) => GENRES[String(genre.id) as keyof typeof GENRES] ?? genre.name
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
            variant="chips"
            title={
              isSameCompanies
                ? developersLinks.length > 1 ? "Разработчики и издатели" : "Разработчик и издатель"
                : developersLinks.length > 1 ? "Разработчики" : "Разработчик"
            }
            content={developersLinks}
          />
        )}

        {shouldShowPublishers && (
          <Fact
            variant="chips"
            title={publishersLinks.length > 1 ? "Издатели" : "Издатель"}
            content={publishersLinks}
          />
        )}
      </ul>

      
        <ul className={cn(styles.facts_group, styles.facts_group__second)}>

        {platforms && platforms.length > 0 && (
          <Fact
            variant="node"
            title={platforms.length > 1 ? "Платформы" : "Платформа"}
            content={<PlatformIcons platforms={platforms} releases={platformReleases} />}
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

        {websites && websites.length > 0 && (
          <Fact
            variant="node"
            title="Ссылки"
            className={styles.fact_sites}
            content={<GameSiteLinks gameSites={websites} className={styles.sites} />}
          />
        )}

      </ul>
    </div>
  );
};

export default GameFacts;
