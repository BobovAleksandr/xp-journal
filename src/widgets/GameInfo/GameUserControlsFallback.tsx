"use client";

import GameControls from "../GameControls/GameControls";
import GameUserControlsSkeleton from "./GameUserControlsSkeleton";
import { getCachedUserGame } from "@/entities/game/model/userGameCache";

type GameUserControlsFallbackProps = {
  id: number;
  isReleased: boolean;
  gameName?: string;
};

// Показывается, пока сервер читает сессию и БД. Если состояние игры уже известно клиенту
// (список игр, наведение на карточку, прошлый визит), рисуем настоящие элементы сразу,
// иначе скелетон. Кэш пуст при первой загрузке страницы, поэтому гидратация совпадает с сервером.
const GameUserControlsFallback = ({ id, isReleased, gameName }: GameUserControlsFallbackProps) => {
  const cached = getCachedUserGame(id);

  if (!cached) return <GameUserControlsSkeleton isReleased={isReleased} />;
  if (!cached.loggedIn) return null;

  return (
    <GameControls
      isReleased={isReleased}
      rating={cached.rating}
      status={cached.status}
      platinum={cached.platinum}
      note={cached.note ?? ""}
      completedAt={cached.completedAt ?? ""}
      inCollection={cached.inCollection}
      gameId={id}
      gameName={gameName}
    />
  );
};

export default GameUserControlsFallback;
