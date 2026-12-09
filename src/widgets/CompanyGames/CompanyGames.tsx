"use client";

import { useEffect } from "react";
import cn from "classnames";
import styles from "./CompanyGames.module.scss";
import GameCard from "@/entities/game/ui/GameCard/GameCard";
import { TCompanyGameCard, TCompanySeries } from "@/entities/company/types";
import {
  resetCompanyFilter,
  setCompanyRole,
  setCompanySeries,
  TCompanyRole,
  useCompanyFilter,
} from "@/features/GamesFilter/model/companyFilterStore";

type CompanyGamesProps = {
  games: TCompanyGameCard[];
  // Все франшизы компании: из них панель фильтра собирает список «Франшиза»
  series: TCompanySeries[];
};

const CompanyGames = ({ games, series }: CompanyGamesProps) => {
  const { role: activeRole } = useCompanyFilter();

  useEffect(() => {
    setCompanySeries(series);
    return resetCompanyFilter;
  }, [series]);

  const developerCount = games.filter((game) => game.developer).length;
  const publisherCount = games.filter((game) => game.publisher).length;

  // Переключатель нужен, только если компания выступала в обеих ролях:
  // иначе вкладка «Все» совпала бы с единственной ролью
  const hasRoles = developerCount > 0 && publisherCount > 0;

  const roles: { key: TCompanyRole; title: string; count: number }[] = [
    { key: "all", title: "Все", count: games.length },
    { key: "developer", title: "Разработчик", count: developerCount },
    { key: "publisher", title: "Издатель", count: publisherCount },
  ];

  const visibleGames =
    !hasRoles || activeRole === "all"
      ? games
      : games.filter((game) => game[activeRole]);

  if (games.length === 0) {
    return <p className={styles.empty}>Игры компании не найдены</p>;
  }

  return (
    <div className={styles.company_games}>
      {hasRoles && (
        <div className={styles.roles} role="tablist" aria-label="Роль компании">
          {roles.map(({ key, title, count }) => {
            const isActive = key === activeRole;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn(styles.role, { [styles.role__active]: isActive })}
                onClick={() => setCompanyRole(key)}
              >
                {title}
                <span className={styles.role_count}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {visibleGames.length > 0 ? (
        <ul className={styles.games_list}>
          {visibleGames.map((game) => (
            <li key={game.id}>
              <GameCard
                gameId={game.id}
                name={game.name}
                slug={game.slug}
                cover={game.cover?.imageId}
                releaseDate={game.releaseDate}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>Нет игр, подходящих под фильтр</p>
      )}
    </div>
  );
};

export default CompanyGames;
