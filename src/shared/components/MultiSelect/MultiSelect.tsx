"use client";

import { useEffect, useRef, useState } from "react";
import cn from "classnames";
import Checkbox from "../Checkbox/Checkbox";
import ChevronIcon from "./assets/chevron.svg";
import styles from "./MultiSelect.module.scss";

type MultiSelectProps<Tkey extends string> = {
  label: string;
  options: Record<Tkey, string>;
  value: Tkey[];
  // Порядок пунктов; по умолчанию — порядок ключей options
  order?: Tkey[];
  onChange: (value: Tkey[]) => void;
  // Что показывать, когда ничего не выбрано
  placeholder?: string;
  // С какого края поля раскрывать список
  align?: "start" | "end";
  className?: string;
};

const MultiSelect = <Tkey extends string>({
  label,
  options,
  value,
  order,
  onChange,
  placeholder = "Любой",
  align = "start",
  className,
}: MultiSelectProps<Tkey>) => {
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const keys = order ?? (Object.keys(options) as Tkey[]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const toggle = (key: Tkey) =>
    onChange(
      value.includes(key) ? value.filter((v) => v !== key) : [...value, key]
    );

  const summary =
    value.length === 0
      ? placeholder
      : value.length <= 2
        ? value.map((key) => options[key]).join(", ")
        : `Выбрано: ${value.length}`;

  return (
    <div ref={rootRef} className={cn(styles.root, isOpen && styles.root_open, className)}>
      <span className={styles.label}>{label}</span>
      <button
        type="button"
        className={cn(styles.trigger, isOpen && styles.trigger_open)}
        aria-expanded={isOpen}
        onClick={() => setOpen((open) => !open)}
      >
        <span
          className={cn(
            styles.summary,
            value.length === 0 && styles.placeholder
          )}
        >
          {summary}
        </span>
        <ChevronIcon width="1em" height="1em" className={styles.chevron} />
      </button>

      {isOpen && (
        <ul className={cn(styles.list, align === "end" && styles.list_end)}>
          {keys.map((key) => (
            <li key={key}>
              <Checkbox
                className={styles.option}
                name={options[key]}
                checked={value.includes(key)}
                onChange={() => toggle(key)}
              >
                {options[key]}
              </Checkbox>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MultiSelect;
