"use client";

import { useState } from "react";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import type { TClientGame } from "@/entities/game/model/types";
import styles from "./GamesRail.module.scss";

type GamesRailProps = {
  label: string;
  games: (TClientGame & { caption?: string })[];
  // Server action «Не интересно»: если передан, у карточек появляется кнопка скрытия
  onDismiss?: (gameId: string) => Promise<void>;
};

// Горизонтальная лента карточек игр с подписью под обложкой, прокрутка свободная
const GamesRail = ({ label, games, onDismiss }: GamesRailProps) => {
  // Скрытые игры убираем сразу, не дожидаясь ответа сервера
  const [hiddenIds, setHiddenIds] = useState<Set<number>>(new Set());

  const handleDismiss = async (gameId: number) => {
    setHiddenIds((prev) => new Set(prev).add(gameId));
    try {
      await onDismiss?.(String(gameId));
    } catch {
      // Не сохранилось — возвращаем карточку на место
      setHiddenIds((prev) => {
        const next = new Set(prev);
        next.delete(gameId);
        return next;
      });
    }
  };

  return (
    <ul className={styles.rail} aria-label={label}>
      {games
        .filter((game) => !hiddenIds.has(game.id))
        .map((game) => (
          <li key={game.id} className={styles.item}>
            <GameCard
              gameId={game.id}
              slug={game.slug}
              cover={game.cover?.imageId}
              name={game.name}
            />
            {onDismiss && (
              <button
                type="button"
                className={styles.dismiss}
                onClick={() => handleDismiss(game.id)}
                aria-label={`Не интересно: ${game.name}`}
              >
                Не интересно
              </button>
            )}
            {game.caption && (
              <span className={styles.caption} title={game.caption}>
                {game.caption}
              </span>
            )}
          </li>
        ))}
    </ul>
  );
};

export default GamesRail;
