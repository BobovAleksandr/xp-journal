'use client';

import {
  GAME_TYPE,
  GENRES,
  GENRE_KEYS,
  MAXIMUM_GAME_RATING,
  PLATFORMS,
  PLATFORM_KEYS,
  STATUS_KEYS,
  USER_GAME_STATUSES,
  TUserGameStatusKey,
} from "@/entities/game/model/constants";
import Filter from "@/shared/components/Filter/ui/Filter/Filter";
import { useState } from "react";
import MultiSelect from "@/shared/components/MultiSelect/MultiSelect";
import RangeSlider from "@/shared/components/RangeSlider/RangeSlider";
import DateField from "@/shared/components/DateField/DateField";
import styles from "./GamesFilter.module.scss";
import Button from "@/shared/components/Button/Button";
import useFilters from "../../hooks/useFilters";

const STATUS_OPTIONS = Object.fromEntries(
  STATUS_KEYS.map((key) => [key, USER_GAME_STATUSES[key].value])
) as Record<TUserGameStatusKey, string>;

const GamesFilter = () => {
  const [isFilterOpen, setFilterOpen] = useState(false);
  const filters = useFilters();

  // Какое действие запущено; панель закрываем, когда переход завершился
  const [action, setAction] = useState<"apply" | "clear" | null>(null);

  if (action && !filters.isPending) {
    setAction(null);
    setFilterOpen(false);
  }

  const handleClearFilter = () => {
    setAction("clear");
    filters.clear();
  };

  const handleCancel = () => {
    filters.discard();
    setFilterOpen(false);
  };

  const handleApplyFilter = () => {
    setAction("apply");
    filters.apply();
  };

  return (
    <Filter
      className={styles.filter}
      isOpen={isFilterOpen}
      onToggle={setFilterOpen}
    >
      <div className={styles.fields}>
        <div className={styles.row}>
          <MultiSelect
            label="Тип контента"
            options={GAME_TYPE}
            value={filters.state.gameType}
            onChange={(gameType) =>
              filters.setState((prev) => ({ ...prev, gameType }))
            }
          />
          <MultiSelect
            label="Мой статус"
            align="end"
            options={STATUS_OPTIONS}
            value={filters.state.gameStatus}
            onChange={(gameStatus) =>
              filters.setState((prev) => ({ ...prev, gameStatus }))
            }
          />
        </div>

        <div className={styles.row}>
          <MultiSelect
            label="Жанр"
            options={GENRES}
            order={GENRE_KEYS}
            value={filters.state.genres}
            onChange={(genres) =>
              filters.setState((prev) => ({ ...prev, genres }))
            }
          />
          <MultiSelect
            label="Платформа"
            placeholder="Любая"
            align="end"
            options={PLATFORMS}
            order={PLATFORM_KEYS}
            value={filters.state.platforms}
            onChange={(platforms) =>
              filters.setState((prev) => ({ ...prev, platforms }))
            }
          />
        </div>

        <div className={styles.row}>
          <DateField
            label="Релиз от"
            value={filters.state.releaseFrom}
            max={filters.state.releaseTo || undefined}
            onChange={(releaseFrom) =>
              filters.setState((prev) => ({ ...prev, releaseFrom }))
            }
          />
          <DateField
            label="Релиз до"
            align="end"
            value={filters.state.releaseTo}
            min={filters.state.releaseFrom || undefined}
            onChange={(releaseTo) =>
              filters.setState((prev) => ({ ...prev, releaseTo }))
            }
          />
        </div>

        <RangeSlider
          label="Моя оценка"
          min={0}
          max={MAXIMUM_GAME_RATING}
          from={filters.state.ratingFrom === "" ? 0 : +filters.state.ratingFrom}
          to={
            filters.state.ratingTo === ""
              ? MAXIMUM_GAME_RATING
              : +filters.state.ratingTo
          }
          onChange={(from, to) =>
            filters.setState((prev) => ({
              ...prev,
              // Крайние значения не ограничивают выборку — храним как «не задано»
              ratingFrom: from === 0 ? "" : String(from),
              ratingTo: to === MAXIMUM_GAME_RATING ? "" : String(to),
            }))
          }
        />
      </div>

      <div className={styles.buttons}>
        <Button
          type="button"
          variant="light"
          loading={filters.isPending && action === "apply"}
          disabled={filters.isPending}
          onClick={handleApplyFilter}
          className={styles.button}
        >
          Применить
        </Button>
        <div className={styles.secondary}>
          <Button
            type="button"
            variant="outline"
            loading={filters.isPending && action === "clear"}
            disabled={filters.isPending}
            className={styles.button}
            onClick={handleClearFilter}
          >
            Очистить
          </Button>
          <Button
            type="button"
            variant="outline"
            className={styles.button}
            onClick={handleCancel}
          >
            Отмена
          </Button>
        </div>
      </div>
    </Filter>
  );
};

export default GamesFilter;
