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
  onClose: () => void;
};

export default function Dialog({
  isOpen,
  children,
  className,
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
    target === dialogRef.current || (target as HTMLElement).classList.contains(styles.dialog_header);

  useEffect(() => {
  const dialog = dialogRef.current;
  if (!dialog) return;

  if (isOpen && !dialog.open) {
    dialog.showModal();
  } else if (!isOpen && dialog.open) {
    dialog.close();
  }
}, [isOpen]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className={cn(styles.dialog, className)}
      onCancel={onClose}
      onMouseDown={(event) => {
        pressedOnBackdrop.current = isBackdrop(event.target);
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && isBackdrop(event.target)) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      <header className={styles.dialog_header}>
        <IconButton
          icon={CloseIcon}
          onClick={onClose}
          variant="large"
          className={styles.dialog_close}
        />
      </header>
      {children}
    </dialog>,
    document.body
  );
}
