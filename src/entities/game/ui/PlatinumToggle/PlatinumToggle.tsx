"use client";

import { memo, useState } from "react";
import cn from "classnames";
import CupIcon from "@/shared/assets/cup.svg";
import CupFilledIcon from "@/shared/assets/cup-filled.svg";
import { TGamePayload } from "@/widgets/GameControls/hooks/gameReducer";
import styles from "./PlatinumToggle.module.scss";

type PlatinumToggleProps = {
  platinum: boolean;
  className?: string;
  action: ({ action, payload }: TGamePayload) => void;
};

// Платина на пройденной игре: контурный кубок, по наведению и после включения заливается серебром.
// При включении — вспышка тени. Подпись «Платина» показывается по наведению.
const PlatinumToggle = ({ platinum, className, action }: PlatinumToggleProps) => {
  // Смена key перезапускает анимацию вспышки
  const [glowKey, setGlowKey] = useState(0);

  const handleClick = () => {
    if (!platinum) setGlowKey((key) => key + 1);
    action({ action: "update", payload: { platinum: !platinum } });
  };

  return (
    <button
      type="button"
      className={cn(styles.toggle, { [styles.toggle__active]: platinum }, className)}
      aria-pressed={platinum}
      aria-label="Платина"
      onClick={handleClick}
    >
      <CupIcon height={32} width={32} className={cn(styles.icon, styles.icon__outline)} aria-hidden="true" />
      <CupFilledIcon
        key={glowKey}
        height={32}
        width={32}
        className={cn(styles.icon, styles.icon__filled, { [styles.icon__glow]: glowKey > 0 })}
        aria-hidden="true"
      />
      <span className={styles.label} aria-hidden="true">Платина</span>
    </button>
  );
};

export default memo(PlatinumToggle);
