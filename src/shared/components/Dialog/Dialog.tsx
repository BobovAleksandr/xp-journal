"use client";

import React, { ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import cn from "classnames";
import IconButton from "@/shared/components/IconButton/IconButton";
import CloseIcon from "@/shared/assets/xmark.svg";
import styles from "./Dialog.module.scss";

type Props = {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
  // На телефоне окно становится шторкой снизу (bottom-sheet): на всю ширину, с ручкой, закрывается свайпом вниз.
  // На десктопе остаётся обычным окном по центру
  sheet?: boolean;
  // Заголовок шторки (на телефоне)
  title?: string;
  onClose: () => void;
};

// Свайп вниз дальше этого порога (px) или быстрее этой скорости (px/мс) закрывает шторку
const CLOSE_DISTANCE = 96;
const CLOSE_VELOCITY = 0.6;

export default function Dialog({
  isOpen,
  children,
  className,
  sheet = false,
  title,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // true только на клиенте (на сервере и при гидрации false)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Закрываем по клику вне содержимого: на подложку, поля самого <dialog> и пустую часть шапки.
  // Нажатие и отпускание должны быть на подложке: выделение текста с выходом за окно не закрывает его
  const pressedOnBackdrop = useRef(false);
  const isBackdrop = (target: EventTarget) =>
    target === dialogRef.current ||
    (!sheet && (target as HTMLElement).classList.contains(styles.dialog_header));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Свайп шторки вниз за шапку: шторка едет за пальцем и закрывается, если её утащили достаточно далеко
  const drag = useRef<{ startY: number; startTime: number; offset: number } | null>(null);

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (!sheet || (event.target as HTMLElement).closest("button")) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    drag.current = { startY: event.clientY, startTime: event.timeStamp, offset: 0 };
    dialog.style.transition = "none";
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const state = drag.current;
    const dialog = dialogRef.current;
    if (!state || !dialog) return;
    state.offset = Math.max(0, event.clientY - state.startY);
    dialog.style.transform = `translateY(${state.offset}px)`;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const state = drag.current;
    const dialog = dialogRef.current;
    drag.current = null;
    if (!state || !dialog) return;
    const velocity = state.offset / Math.max(1, event.timeStamp - state.startTime);
    if (state.offset > CLOSE_DISTANCE || (state.offset > 24 && velocity > CLOSE_VELOCITY)) {
      onClose();
      return;
    }
    dialog.style.transition = "transform 0.2s ease-out";
    dialog.style.transform = "";
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className={cn(styles.dialog, sheet && styles.dialog_sheet, className)}
      aria-label={title}
      onCancel={(event) => {
        // Закрытие по Esc/«назад» отдаём родителю: <dialog> сам не закрывается, пока isOpen не сменится
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        pressedOnBackdrop.current = isBackdrop(event.target);
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && isBackdrop(event.target)) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      <header
        className={styles.dialog_header}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {sheet && <span className={styles.dialog_handle} aria-hidden="true" />}
        {sheet && title && <h2 className={styles.dialog_title}>{title}</h2>}
        <IconButton
          icon={CloseIcon}
          onClick={onClose}
          variant="large"
          aria-label="Закрыть"
          className={styles.dialog_close}
        />
      </header>
      {sheet ? <div className={styles.dialog_body}>{children}</div> : children}
    </dialog>,
    document.body
  );
}
