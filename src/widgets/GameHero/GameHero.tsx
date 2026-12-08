import Link from "next/link";
import { cookies } from "next/headers";
import cn from "classnames";
import styles from "./GameHero.module.scss";
import GameCover from "@/entities/game/ui/GameCover/GameCover";
import GameHeroControls from "./GameHeroControls";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import { getUserGameById } from "@/shared/api/toDb/getUserGameById";
import { PUBLIC_ROUTES } from "@/app/constants";
import {
  GAME_STATUS,
  GAME_TYPE,
  WEBSITE_TYPE,
  TUserGameStatusKey,
} from "@/entities/game/model/constants";
import {
  TClientImage,
  TCollection,
  TCompany,
  TGenre,
  TGameClient,
  TPltaform,
  TWebsite,
} from "@/entities/game/model/types";

type GameHeroProps = {
  id: number;
  className?: string;
  name: string;
  cover?: TClientImage;
  gameType: TGameClient["gameType"];
  gameStatus: TGameClient["gameStatus"];
  releaseDate?: number;
  isReleased: boolean;
  daysToRelease?: number;
  developers?: TCompany[];
  publishers?: TCompany[];
  collection?: TCollection;
  platforms?: TPltaform[];
  genres?: TGenre[];
  websites?: TWebsite[];
  summary?: string;
};

const CompanyLinks = ({ companies }: { companies: TCompany[] }) => (
  <>
    {companies.map((company, index) => (
      <span key={company.slug}>
        {index > 0 && ", "}
        <Link
          href={`${PUBLIC_ROUTES.COMPANIES}${company.slug}`}
          className={styles.link}
        >
          {company.name}
        </Link>
      </span>
    ))}
  </>
);

// Новая версия блока с информацией об игре. Не заменяет GameInfo, живёт отдельно.
const GameHero = async ({
  id,
  className,
  name,
  cover,
  gameType,
  gameStatus,
  releaseDate,
  isReleased,
  daysToRelease,
  developers = [],
  publishers = [],
  collection,
  platforms = [],
  genres = [],
  websites = [],
  summary,
}: GameHeroProps) => {
  const currentCookies = (await cookies()).toString();
  const session = await getCurrentSession(currentCookies);
  const userId = session?.user.id;
  const userGame = userId ? await getUserGameById(id) : null;

  const year = releaseDate ? new Date(releaseDate * 1000).getFullYear() : null;
  const eyebrow = [
    GAME_TYPE[gameType],
    GAME_STATUS[gameStatus],
    year,
  ].filter(Boolean);

  const facts = [
    collection && {
      title: "Серия",
      content: (
        <Link
          href={`${PUBLIC_ROUTES.COLLECTIONS}${collection.slug}`}
          className={styles.link}
        >
          {collection.name}
        </Link>
      ),
    },
    platforms.length > 0 && {
      title: platforms.length > 1 ? "Платформы" : "Платформа",
      content: platforms.map((p) => p.name).join(", "),
    },
    genres.length > 0 && {
      title: genres.length > 1 ? "Жанры" : "Жанр",
      content: genres.map((g) => g.name).join(", "),
    },
  ].filter(Boolean) as { title: string; content: React.ReactNode }[];

  return (
    <section className={cn(styles.hero, className)}>
      <div className={styles.cover_wrap}>
        <GameCover
          cover={cover?.imageId}
          name={name}
          variant="gamePage"
          className={styles.cover}
        />
      </div>

      <div className={styles.info}>
        <header>
          {eyebrow.length > 0 && (
            <p className={styles.eyebrow}>{eyebrow.join(" · ")}</p>
          )}
          <h1 className={styles.title}>{name}</h1>
          {(developers.length > 0 || publishers.length > 0) && (
            <p className={styles.credits}>
              {developers.length > 0 && (
                <span>
                  {developers.length > 1 ? "Разработчики" : "Разработчик"}{" "}
                  <CompanyLinks companies={developers} />
                </span>
              )}
              {developers.length > 0 && publishers.length > 0 && (
                <span className={styles.dot}>·</span>
              )}
              {publishers.length > 0 && (
                <span>
                  {publishers.length > 1 ? "Издатели" : "Издатель"}{" "}
                  <CompanyLinks companies={publishers} />
                </span>
              )}
            </p>
          )}
          {!isReleased && daysToRelease && (
            <p className={styles.release_note}>
              Выйдет через {daysToRelease} дн.
            </p>
          )}
        </header>

        {userId && (
          <GameHeroControls
            gameId={id}
            isReleased={isReleased}
            inCollection={!!userGame}
            status={
              userGame?.status ?? ("notCompleted" satisfies TUserGameStatusKey)
            }
            rating={userGame?.rating ?? 0}
          />
        )}

        {summary && <p className={styles.summary}>{summary}</p>}

        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.title}>
                <dt>{fact.title}</dt>
                <dd>{fact.content}</dd>
              </div>
            ))}
          </dl>
        )}

        {websites.length > 0 && (
          <ul className={styles.sites}>
            {websites.map((site) => {
              const type = site.type || 1;
              const { icon: Icon, title } = WEBSITE_TYPE[type];
              return (
                <li key={site.id}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.site}
                  >
                    <Icon height={18} width={18} />
                    {title}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};

export default GameHero;
