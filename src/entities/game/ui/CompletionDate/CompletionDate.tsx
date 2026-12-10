"use client";

import { useEffect, useRef, useState } from "react";
import Calendar from "@/shared/components/Calendar/Calendar";
import Dialog from "@/shared/components/Dialog/Dialog";
import { useIsMobile } from "@/shared/utils/useMediaQuery";
import { todayIso } from "@/shared/components/Calendar/dateUtils";
import { formatDateOnly } from "@/shared/utils/dateOnly";
import styles from "./CompletionDate.module.scss";

type CompletionDateProps = {
  // День прохождения YYYY-MM-DD; пусто — не указан
  date: string;
  // Сохраняет дату (пустая строка стирает); при ошибке бросает исключение
  onSave: (date: string) => Promise<void>;
};

// Тихая строка «Пройдена 12 декабря 2026» в строке заголовка оценки. Клик открывает календарь проекта над строкой:
// своих полей в интерфейсе не нужно. Без даты вместо строки приглушённая подсказка «Указать дату»
const CompletionDate = ({ date, onSave }: CompletionDateProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const isMobile = useIsMobile();

  // Закрываем по клику вне календаря и по Escape. На телефоне календарь в шторке, она закрывается сама
  useEffect(() => {
    if (!isOpen || isMobile) return;
    const handleMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isMobile]);

  const save = async (next: string) => {
    setOpen(false);
    setHasError(false);
    try {
      await onSave(next);
    } catch {
      setHasError(true);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        className={date ? styles.trigger : `${styles.trigger} ${styles.trigger__empty}`}
        aria-expanded={isOpen}
        title="Изменить дату прохождения"
        onClick={() => setOpen((open) => !open)}
      >
        {date ? `Пройдена ${formatDateOnly(date)}` : "Указать дату прохождения"}
      </button>
      {hasError && <span className={styles.error}>Не удалось сохранить дату</span>}

      {isMobile ? (
        <Dialog sheet title="Дата прохождения" isOpen={isOpen} onClose={() => setOpen(false)}>
          <div className={styles.sheet_content}>
            <Calendar value={date} max={todayIso()} onSelect={save} />
            {date && (
              <button type="button" className={styles.clear} onClick={() => save("")}>
                Убрать дату
              </button>
            )}
          </div>
        </Dialog>
      ) : (
        isOpen && (
          <div className={styles.popover}>
            <Calendar value={date} max={todayIso()} onSelect={save} />
            {date && (
              <button type="button" className={styles.clear} onClick={() => save("")}>
                Убрать дату
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
};

export default CompletionDate;
