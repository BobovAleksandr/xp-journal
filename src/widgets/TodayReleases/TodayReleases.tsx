import Image from "next/image";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/app/constants";
import getReleasesToday from "@/shared/api/toIgdb/getReleasesToday";
import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import PageSection from "@/shared/components/PageSection/PageSection";
import GameCover from "@/entities/game/ui/GameCover/GameCover";
import GamesRail from "@/widgets/GamesRail/GamesRail";
import styles from "./TodayReleases.module.scss";

// Сегодняшние релизы: большая карточка самой ожидаемой игры и список остальных
const TodayReleases = async () => {
  const { hero, others } = await getReleasesToday();

  if (!hero) {
    return (
      <PageSection heading="Выходит сегодня">
        <p className={styles.empty}>Сегодня заметных релизов нет</p>
      </PageSection>
    );
  }

  const meta = [hero.developers.slice(0, 2).join(", "), hero.genres.slice(0, 3).join(", ")].filter(Boolean);

  return (
    <PageSection heading="Выходит сегодня">
      <article className={styles.hero}>
        {hero.screenshot && (
          <Image
            className={styles.background}
            src={buildImageUrl(hero.screenshot, "original")}
            alt=""
            fill
            sizes="(max-width: 1480px) 100vw, 1440px"
            priority
            quality={IMAGE_QUALITY}
          />
        )}
        <div className={styles.shade} />

        <div className={styles.content}>
          <GameCover
            className={styles.cover}
            cover={hero.cover?.imageId}
            name={hero.name}
            variant="mainPage"
            sizes="(max-width: 767px) 136px, 220px"
          />

          <div className={styles.info}>
            <p className={styles.badge}>Самая ожидаемая</p>
            <h3 className={styles.title}>{hero.name}</h3>
            {(meta.length > 0 || hero.platforms.length > 0) && (
              <div className={styles.facts}>
                {meta.length > 0 && <p className={styles.meta}>{meta.join(" · ")}</p>}
                {hero.platforms.length > 0 && (
                  <p className={styles.platforms}>{hero.platforms.join(", ")}</p>
                )}
              </div>
            )}
            {hero.summary && <p className={styles.summary}>{hero.summary}</p>}
            <Link href={`${PUBLIC_ROUTES.GAMES}${hero.slug}/`} className={styles.link}>
              Подробнее
            </Link>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <>
          <h3 className={styles.subheading}>Также сегодня</h3>
          <GamesRail label="Другие релизы сегодня" games={others} />
        </>
      )}
    </PageSection>
  );
};

export default TodayReleases;
