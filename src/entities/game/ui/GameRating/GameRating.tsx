"use client";

import { CSSProperties, memo, ReactNode, useState } from "react";
import styles from "./GameRating.module.scss";
import cn from "classnames";
import IconButton from "@/shared/components/IconButton/IconButton";
import CrossIcon from "@/shared/assets/xmark.svg";
import { MAXIMUM_GAME_RATING } from "../../model/constants";
import { TGamePayload } from "@/widgets/GameControls/hooks/gameReducer";

type GameRatingProps = {
  className?: string;
  rating?: number;
  // Справа в строке заголовка (например, день прохождения)
  aside?: ReactNode;
  action: ({ action, payload }: TGamePayload) => void;
};

// Цвет числа — точка на том же градиенте красный → жёлтый → зелёный, что и на шкале
const getColor = (value: number) => {
  const t = (value - 0.5) / MAXIMUM_GAME_RATING;
  return t < 0.5
    ? `color-mix(in oklab, var(--rating-mid) ${t * 200}%, var(--rating-low))`
    : `color-mix(in oklab, var(--rating-high) ${(t - 0.5) * 200}%, var(--rating-mid))`;
};

const GameRating = ({ className, action, rating = 0, aside }: GameRatingProps) => {
  // Блок под курсором или в фокусе (0 — нет)
  const [hovered, setHovered] = useState(0);
  // Счётчик кликов: смена key перезапускает анимацию вспышки
  const [pulse, setPulse] = useState({ value: 0, key: 0 });

  const shown = hovered || rating;

  const handleSelect = (value: number) => {
    action({ action: "update", payload: { rating: value } });
    setPulse((prev) => ({ value, key: prev.key + 1 }));
  };

  return (
    <div className={cn(styles.group, className)}>
      <div className={styles.main}>
      <div className={styles.header}>
        <span className={styles.label} id="game-rating-label">Моя оценка</span>
        {aside}
      </div>
      <ul
        className={styles.scale}
        role="group"
        aria-labelledby="game-rating-label"
        onMouseLeave={() => setHovered(0)}
      >
        {Array.from({ length: MAXIMUM_GAME_RATING }, (_, index) => {
          const value = index + 1;
          // Над одним блоком: при наведении — под курсором, иначе — текущая оценка
          const tooltipVisible = value === shown;
          return (
            <li key={value} className={styles.item}>
              <button
                type="button"
                className={cn(styles.segment, {
                  [styles.segment__filled]: value <= shown,
                })}
                style={{ "--i": index } as CSSProperties}
                aria-label={`Оценка ${value} из ${MAXIMUM_GAME_RATING}`}
                aria-pressed={value === rating}
                onMouseEnter={() => setHovered(value)}
                onFocus={() => setHovered(value)}
                onBlur={() => setHovered(0)}
                onClick={() => handleSelect(value)}
              />
              <span
                className={cn(styles.tooltip, {
                  [styles.tooltip__visible]: tooltipVisible,
                })}
                style={{ "--zone-color": getColor(value) } as CSSProperties}
                aria-hidden="true"
              >
                {value}
                {pulse.value === value && (
                  <span key={pulse.key} className={styles.glow} />
                )}
              </span>
            </li>
          );
        })}
      </ul>
      </div>
      <IconButton
        className={cn(styles.reset, { [styles.disabled]: rating === 0 })}
        icon={CrossIcon}
        variant="large"
        title="Обнулить рейтинг"
        onClick={() => {
          action({ action: "update", payload: { rating: 0 } });
          setPulse((prev) => ({ value: 0, key: prev.key }));
        }}
      />
    </div>
  );
};

export default memo(GameRating);
