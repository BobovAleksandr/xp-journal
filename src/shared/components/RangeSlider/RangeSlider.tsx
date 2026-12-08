"use client";

import { useRef, type PointerEvent } from "react";
import styles from "./RangeSlider.module.scss";

type RangeSliderProps = {
  label: string;
  min: number;
  max: number;
  // Текущие границы диапазона (включительно)
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
};

// Двухточечный ползунок: два прозрачных range-input поверх общей дорожки
const RangeSlider = ({
  label,
  min,
  max,
  from,
  to,
  onChange,
}: RangeSliderProps) => {
  const span = max - min;
  const left = ((from - min) / span) * 100;
  const right = ((to - min) / span) * 100;
  const sliderRef = useRef<HTMLDivElement | null>(null);

  // Клик по дорожке или цифре: двигаем ближайший к точке клика конец диапазона
  const handleTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const slider = sliderRef.current;
    if (!slider || e.button !== 0 || e.target instanceof HTMLInputElement)
      return;

    const rect = slider.getBoundingClientRect();
    const ratio = Math.min(
      Math.max((e.clientX - rect.left) / rect.width, 0),
      1,
    );
    const value = Math.round(min + ratio * span);

    if (value <= from) onChange(value, to);
    else if (value >= to) onChange(from, value);
    else if (value - from < to - value) onChange(value, to);
    else onChange(from, value);
  };

  const isFull = from === min && to === max;

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>
          {isFull ? "Любая" : from === to ? from : `${from} – ${to}`}
        </span>
      </div>

      <div className={styles.body} onPointerDown={handleTrackPointerDown}>
        <div ref={sliderRef} className={styles.slider}>
          <div className={styles.track} />
          <div
            className={styles.fill}
            style={{ left: `${left}%`, right: `${100 - right}%` }}
          />
          <input
            type="range"
            className={styles.input}
            min={min}
            max={max}
            step={1}
            value={from}
            aria-label={`${label}: от`}
            // У правого края левый ползунок должен быть сверху, иначе его не сдвинуть назад
            style={{ zIndex: from >= max - 1 ? 2 : 1 }}
            onChange={(e) => onChange(Math.min(+e.target.value, to), to)}
          />
          <input
            type="range"
            className={styles.input}
            min={min}
            max={max}
            step={1}
            value={to}
            aria-label={`${label}: до`}
            onChange={(e) => onChange(from, Math.max(+e.target.value, from))}
          />
        </div>

        <div className={styles.scale} aria-hidden>
          {Array.from({ length: span + 1 }, (_, i) => (
            <span key={i}>{min + i}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RangeSlider;
