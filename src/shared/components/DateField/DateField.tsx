"use client";

import { useEffect, useRef, useState } from "react";
import cn from "classnames";
import Calendar from "../Calendar/Calendar";
import CalendarIcon from "../Calendar/assets/calendar.svg";
import { displayToIso, isoToDisplay, maskDate } from "../Calendar/dateUtils";
import styles from "./DateField.module.scss";

type DateFieldProps = {
  label: string;
  // YYYY-MM-DD или пустая строка
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  max?: string;
  // С какого края поля выравнивать календарь
  align?: "start" | "end";
};

const DateField = ({ label, value, onChange, min, max, align = "start" }: DateFieldProps) => {
  const [text, setText] = useState(isoToDisplay(value));
  const [syncedValue, setSyncedValue] = useState(value);
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Значение изменилось снаружи (сброс, переход по ссылке) — обновляем текст
  if (syncedValue !== value) {
    setSyncedValue(value);
    if (displayToIso(text) !== value) setText(isoToDisplay(value));
  }

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleInput = (raw: string) => {
    const masked = maskDate(raw);
    setText(masked);
    if (masked === "") {
      onChange("");
      return;
    }
    const iso = displayToIso(masked);
    if (iso) onChange(iso);
  };

  return (
    <div ref={rootRef} className={cn(styles.root, isOpen && styles.root_open)}>
      <span className={styles.label}>{label}</span>
      <div className={styles.field}>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={styles.input}
          placeholder="__.__.____"
          maxLength={10}
          value={text}
          onChange={(e) => handleInput(e.target.value)}
          aria-label={label}
        />
        <button
          type="button"
          className={styles.toggle}
          aria-label="Открыть календарь"
          onClick={() => setOpen((open) => !open)}
        >
          <CalendarIcon width="1em" height="1em" />
        </button>
      </div>
      {isOpen && (
        <Calendar
          className={cn(styles.popover, align === "end" && styles.popover_end)}
          value={value}
          min={min}
          max={max}
          onSelect={(iso) => {
            onChange(iso);
            setText(isoToDisplay(iso));
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default DateField;
