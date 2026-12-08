"use client";

import { useState } from "react";
import cn from "classnames";
import styles from "./Calendar.module.scss";
import { MONTHS, WEEKDAYS, parseIso, todayIso, toIso } from "./dateUtils";

type CalendarProps = {
  // Выбранная дата, YYYY-MM-DD
  value: string;
  onSelect: (iso: string) => void;
  // Недоступные даты за пределами диапазона, YYYY-MM-DD
  min?: string;
  max?: string;
  className?: string;
};

const Calendar = ({ value, onSelect, min, max, className }: CalendarProps) => {
  const today = todayIso();
  const initial = parseIso(value) ?? parseIso(today)!;
  const [view, setView] = useState({ year: initial.year, month: initial.month });

  const shiftMonth = (delta: number) =>
    setView(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });

  // Пустые ячейки до первого дня (неделя начинается с понедельника)
  const offset = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className={cn(styles.calendar, className)}>
      <div className={styles.header}>
        <button type="button" className={styles.nav} onClick={() => shiftMonth(-12)} aria-label="Предыдущий год">
          «
        </button>
        <button type="button" className={styles.nav} onClick={() => shiftMonth(-1)} aria-label="Предыдущий месяц">
          ‹
        </button>
        <span className={styles.title}>
          {MONTHS[view.month]} {view.year}
        </span>
        <button type="button" className={styles.nav} onClick={() => shiftMonth(1)} aria-label="Следующий месяц">
          ›
        </button>
        <button type="button" className={styles.nav} onClick={() => shiftMonth(12)} aria-label="Следующий год">
          »
        </button>
      </div>

      <div className={styles.grid}>
        {WEEKDAYS.map((day) => (
          <span key={day} className={styles.weekday}>
            {day}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />;
          const iso = toIso(view.year, view.month, day);
          const disabled = (!!min && iso < min) || (!!max && iso > max);
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              className={cn(
                styles.day,
                iso === value && styles.selected,
                iso === today && styles.today
              )}
              onClick={() => onSelect(iso)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
