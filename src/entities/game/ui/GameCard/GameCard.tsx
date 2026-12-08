"use client";

import { PUBLIC_ROUTES } from "@/app/constants";
import styles from "./GameCard.module.scss";
import cn from "classnames";
import Link from "next/link";
import { useState } from "react";
import { warmUserGame } from "@/entities/game/model/userGameCache";
import { getUserGameState } from "@/shared/api/toDb/getUserGameState";
import GameCover from "../GameCover/GameCover";

type GameCardProps = {
  className?: string;
  // Id игры в IGDB: по нему прогреваем данные пользователя (статус, оценка) до перехода
  gameId?: number;
  slug: string;
  cover?: string;
  name: string;
};

const GameCard = ({ cover, slug, name, className, gameId }: GameCardProps) => {
  // В сетках десятки карточек: данные игры префетчим только когда пользователь проявил интерес
  // (наведение, фокус, касание), а до этого ссылка грузит только общий App Shell
  const [isIntent, setIsIntent] = useState(false);
  const showIntent = () => {
    setIsIntent(true);
    if (gameId !== undefined) warmUserGame(gameId, getUserGameState);
  };

  return (
    <Link
      href={`${PUBLIC_ROUTES.GAMES}${slug}/`}
      className={cn(styles.card, className)}
      title={name}
      prefetch={isIntent ? true : "auto"}
      onMouseEnter={showIntent}
      onFocus={showIntent}
      onTouchStart={showIntent}
    >
      <GameCover cover={cover} name={name} variant="mainPage" />
    </Link>
  );
};

export default GameCard;
