"use client";

import { useRef } from "react";
import IconButton from "@/shared/components/IconButton/IconButton";
import IconRight from "@/shared/assets/chevron-right.svg";
import IconLeft from "@/shared/assets/chevron-left.svg";
import cn from "classnames";
import styles from "./GalleryControls.module.scss";

type Props = {
  children: React.ReactNode;
  onNext: () => void;
  onPrev: () => void;
  className?: string;
};

// Горизонтальный свайп длиннее этого порога (px) листает галерею
const SWIPE_DISTANCE = 48;

const GalleryControls = ({ children, onNext, onPrev, className }: Props) => {
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className={cn(styles.gallery_container, className)}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        touchStart.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        // Только явный горизонтальный жест: вертикальный остаётся прокруткой
        if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        if (dx < 0) onNext();
        else onPrev();
      }}
    >
      <IconButton
        icon={IconLeft}
        onClick={onPrev}
        variant="large"
        aria-label="Предыдущий"
        className={cn(styles.dialog_image_button, styles.prev)}
      />
      <div className={styles.content}>{children}</div>
      <IconButton
        icon={IconRight}
        onClick={onNext}
        variant="large"
        aria-label="Следующий"
        className={cn(styles.dialog_image_button, styles.next)}
      />
    </div>
  );
};

export default GalleryControls;
