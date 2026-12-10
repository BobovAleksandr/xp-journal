"use client";

import { useState } from "react";
import Image from "next/image";
import cn from "classnames";
import Dialog from "@/shared/components/Dialog/Dialog";
import GameCover from "../GameCover/GameCover";
import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import styles from "./ZoomableCover.module.scss";

type ZoomableCoverProps = {
  cover?: string;
  name: string;
  className?: string;
};

// Ширина крупного постера: ограничена высотой экрана (пропорции 464:633), на телефоне — шириной
const ZOOMED_SIZES = "(max-width: 767px) 100vw, calc((100vh - 5rem) * 0.733)";

// Постер на странице игры: по клику открывается крупно в окне. Без обложки (заглушка) увеличивать нечего
const ZoomableCover = ({ cover, name, className }: ZoomableCoverProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!cover) {
    return <GameCover cover={cover} name={name} variant="gamePage" className={className} />;
  }

  return (
    <>
      <button
        type="button"
        className={cn(styles.trigger, className)}
        aria-label={`Увеличить обложку ${name}`}
        onClick={() => setIsOpen(true)}
      >
        <GameCover cover={cover} name={name} variant="gamePage" className={styles.cover} />
      </button>
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {/* Рамка сразу нужного размера: окно не прыгает, пока грузится крупный постер */}
        <div className={styles.frame}>
          {/* Та же обложка, что на странице: уже в кэше браузера, поэтому видна мгновенно, пока догружается крупная */}
          <GameCover cover={cover} name="" variant="gamePage" className={styles.thumb} />
          <Image
            fill
            className={cn(styles.zoomed, isLoaded && styles.zoomed__loaded)}
            src={buildImageUrl(cover, "original")}
            alt={name}
            sizes={ZOOMED_SIZES}
            quality={IMAGE_QUALITY}
            loading="eager"
            onLoad={() => setIsLoaded(true)}
          />
        </div>
      </Dialog>
    </>
  );
};

export default ZoomableCover;
