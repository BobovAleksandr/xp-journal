"use client";

import Dialog from "@/shared/components/Dialog/Dialog";
import Button from "@/shared/components/Button/Button";
import GameCover from "@/entities/game/ui/GameCover/GameCover";
import GameSiteLink from "@/entities/game/ui/GameSiteLink/GameSiteLink";
import convertDate from "@/shared/utils/convertDate";
import { PUBLIC_ROUTES } from "@/app/constants";
import type { TReleaseNoticeGame } from "@/shared/api/toDb/getReleaseNotices";
import styles from "./ReleaseNotice.module.scss";

type ReleaseNoticeDialogProps = {
  game: TReleaseNoticeGame | null;
  onClose: () => void;
};

const ReleaseNoticeDialog = ({ game, onClose }: ReleaseNoticeDialogProps) => {
  return (
    <Dialog sheet isOpen={game !== null} onClose={onClose}>
      {game && (
        <div className={styles.notice} role="alertdialog" aria-label={`${game.name} вышла`}>
          <GameCover cover={game.coverImageId} name={game.name} variant="gamePage" sizes="(max-width: 767px) 120px, 272px" className={styles.cover} />

          <div className={styles.content}>
            <p className={styles.kicker}>
              {game.isMissed ? "Пока вас не было" : "Сегодня релиз"}
            </p>
            <h2 className={styles.title}>{game.name} уже вышла!</h2>
            <p className={styles.text}>
              {game.isMissed
                ? `Пока вас не было, игра из вашего списка «Хочу пройти» вышла — ${convertDate(game.releaseDate)}. Самое время наверстать.`
                : "Игра из вашего списка «Хочу пройти» наконец доступна. Самое время начать."}
            </p>

            {game.websites.length > 0 && (
              <ul className={styles.sites} aria-label="Где посмотреть и купить">
                {game.websites.map((site) => (
                  <li key={site.id}>
                    <GameSiteLink website={site} />
                  </li>
                ))}
              </ul>
            )}

            <div className={styles.actions}>
              <Button
                variant="light"
                as="internalLink"
                href={`${PUBLIC_ROUTES.GAMES}${game.slug}/`}
                onClick={onClose}
              >
                Открыть страницу игры
              </Button>
              <Button variant="outline" onClick={onClose}>
                Позже
              </Button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};

export default ReleaseNoticeDialog;
