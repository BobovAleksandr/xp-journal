"use client";

import { useEffect, useState } from "react";
import { setCachedUserGame } from "@/entities/game/model/userGameCache";
import styles from "./GamesList.module.scss";
import cn from "classnames";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import { TUserGameFull } from "@/entities/game/model/types";
import {
  USER_GAME_STATUSES,
  STATUS_KEYS,
  TUserGameStatusKey,
} from "@/entities/game/model/constants";

type GamesListProps = {
  className?: string;
  games: TUserGameFull[];
};

// Платина — не статус, а отметка на пройденной игре, но во вкладках стоит отдельным пунктом
type TTabKey = "all" | TUserGameStatusKey | "platinum";

const GamesList = ({ className, games }: GamesListProps) => {
  const [activeTab, setActiveTab] = useState<TTabKey>("all");

  // Статусы и оценки уже есть в списке — кладём в клиентский кэш, чтобы страница игры
  // показала их сразу, без скелетона
  useEffect(() => {
    games.forEach((game) =>
      setCachedUserGame(game.id, {
        loggedIn: true,
        inCollection: true,
        status: game.status,
        rating: game.rating,
        platinum: game.platinum,
        note: game.note ?? "",
        completedAt: game.completedAt ?? "",
      })
    );
  }, [games]);

  const counts = games.reduce(
    (acc, game) => {
      acc[game.status] += 1;
      return acc;
    },
    Object.fromEntries(STATUS_KEYS.map((key) => [key, 0])) as Record<
      TUserGameStatusKey,
      number
    >
  );

  const tabs: { key: TTabKey; title: string; count: number }[] = [
    { key: "all", title: "Все", count: games.length },
    ...STATUS_KEYS.map((key) => ({
      key,
      title: USER_GAME_STATUSES[key].value,
      count: counts[key],
    })),
    {
      key: "platinum",
      title: "Платина",
      count: games.filter((game) => game.platinum).length,
    },
  ];

  const visibleGames =
    activeTab === "all"
      ? games
      : activeTab === "platinum"
        ? games.filter((game) => game.platinum)
        : games.filter((game) => game.status === activeTab);

  return (
    <section className={cn(styles.games, className)}>
      <div className={styles.tabs} role="tablist" aria-label="Статусы игр">
        {tabs.map(({ key, title, count }) => {
          const isActive = key === activeTab;
          return (
            <button
              key={key}
              id={`games-tab-${key}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="games-tabpanel"
              className={cn(styles.tab, {
                [styles.tab__active]: isActive,
                [styles.tab__empty]: count === 0,
              })}
              onClick={() => setActiveTab(key)}
            >
              {key !== "all" && (
                <span
                  className={styles.tab_dot}
                  style={{ backgroundColor: `var(--status-${key})` }}
                />
              )}
              {title}
              <span className={styles.tab_count}>{count}</span>
            </button>
          );
        })}
      </div>

      <div
        id="games-tabpanel"
        role="tabpanel"
        aria-labelledby={`games-tab-${activeTab}`}
      >
        {visibleGames.length > 0 ? (
          <ul className={styles.gamesList}>
            {visibleGames.map((game) => (
              <li key={game.id}>
                <GameCard
                  gameId={game.id}
                  slug={game.slug}
                  cover={game.cover?.imageId}
                  name={game.name}
                  showStatus={false}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>В этом разделе пока нет игр</p>
        )}
      </div>
    </section>
  );
};

export default GamesList;
