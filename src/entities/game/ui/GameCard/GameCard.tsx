"use client";

import { PUBLIC_ROUTES } from "@/app/constants";
import styles from "./GameCard.module.scss";
import cn from "classnames";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  queueUserGameLoad,
  useCachedUserGame,
  warmUserGame,
} from "@/entities/game/model/userGameCache";
import { getUserGameState } from "@/shared/api/toDb/getUserGameState";
import { getUserGameStates } from "@/shared/api/toDb/getUserGameStates";
import convertDate from "@/shared/utils/convertDate";
import GameCover from "../GameCover/GameCover";
import GameStatusBadge from "../GameStatusBadge/GameStatusBadge";

type GameCardProps = {
  className?: string;
  // Id игры в IGDB: по нему прогреваем данные пользователя (статус, оценка) до перехода
  gameId?: number;
  slug: string;
  cover?: string;
  name: string;
  // Дата выхода (unix-время): показываем под названием по наведению
  releaseDate?: number;
  // Значок статуса игры из коллекции пользователя; на «Моих играх» он не нужен
  showStatus?: boolean;
};

const GameCard = ({
  cover,
  slug,
  name,
  releaseDate,
  className,
  gameId,
  showStatus = true,
}: GameCardProps) => {
  // В сетках десятки карточек: данные игры префетчим только когда пользователь проявил интерес
  // (наведение, фокус, касание), а до этого ссылка грузит только общий App Shell
  const [isIntent, setIsIntent] = useState(false);
  const showIntent = () => {
    setIsIntent(true);
    if (gameId !== undefined) warmUserGame(gameId, getUserGameState);
  };

  const userGame = useCachedUserGame(showStatus ? gameId : undefined);

  useEffect(() => {
    if (showStatus && gameId !== undefined) queueUserGameLoad(gameId, getUserGameStates);
  }, [showStatus, gameId]);

  return (
    <Link
      href={`${PUBLIC_ROUTES.GAMES}${slug}/`}
      className={cn(styles.card, className)}
      prefetch={isIntent ? true : "auto"}
      onMouseEnter={showIntent}
      onFocus={showIntent}
      onTouchStart={showIntent}
    >
      <GameCover cover={cover} name={name} variant="mainPage" />
      {/* Название уже есть в alt обложки, поэтому для скринридеров подпись скрыта */}
      <span
        aria-hidden="true"
        className={cn(styles.name, { [styles.name__always]: !cover })}
      >
        <span className={styles.name_text}>{name}</span>
        {releaseDate && <span className={styles.name_date}>{convertDate(releaseDate)}</span>}
      </span>
      {userGame?.loggedIn && userGame.inCollection && (
        <GameStatusBadge status={userGame.status} />
      )}
    </Link>
  );
};

export default GameCard;
