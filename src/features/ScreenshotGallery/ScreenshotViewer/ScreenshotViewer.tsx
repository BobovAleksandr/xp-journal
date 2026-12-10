"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import cn from "classnames";
import GalleryControls from "@/shared/components/GalleryControls/GalleryControls";
import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import { useDialogWithKeyboard } from "@/shared/utils/useDialogWithKeyboard";
import { PUBLIC_ROUTES } from "@/app/constants";
import { SCREENSHOT_THUMB_SIZES } from "../Screenshot/Screenshot";
import styles from "./ScreenshotViewer.module.scss";

export type TViewerScreenshot = { id: number; imageId: string };

type Props = {
  slug: string;
  gameName: string;
  screenshots: TViewerScreenshot[];
  initialIndex: number;
};

// Размер кадра: на всю доступную ширину, но так, чтобы 16:9 помещалось по высоте экрана
const VIEWER_SIZES = "100vw";

// Листание живёт на клиенте и отзывается мгновенно: индекс меняется в состоянии, а адрес в строке
// подменяется через history.replaceState (Next синхронизирует его с роутером без запроса на сервер)
const ScreenshotViewer = ({ slug, gameName, screenshots, initialIndex }: Props) => {
  const [index, setIndex] = useState(initialIndex);
  // Какой кадр уже догрузился в полном размере: до тех пор под ним виден уже кэшированный превью из сетки
  const [loadedId, setLoadedId] = useState<number | null>(null);

  const total = screenshots.length;

  const go = useCallback(
    (next: number) => {
      const normalized = (next + total) % total;
      setIndex(normalized);
      window.history.replaceState(null, "", `${PUBLIC_ROUTES.GAMES}${slug}/screenshots/${normalized}/`);
    },
    [slug, total]
  );

  const onNext = useCallback(() => go(index + 1), [go, index]);
  const onPrev = useCallback(() => go(index - 1), [go, index]);
  useDialogWithKeyboard({ isOpen: true, onNext, onPrev });

  const current = screenshots[index];
  const neighbours = total > 1 ? [screenshots[(index + 1) % total], screenshots[(index - 1 + total) % total]] : [];
  const isLoaded = loadedId === current.id;

  return (
    <GalleryControls onNext={onNext} onPrev={onPrev}>
      <div className={styles.frame}>
        {/* Превью из сетки скриншотов уже в кэше браузера: показывается сразу, пока грузится полный размер */}
        <Image
          fill
          className={styles.thumb}
          src={buildImageUrl(current.imageId, "original")}
          alt=""
          sizes={SCREENSHOT_THUMB_SIZES}
          quality={IMAGE_QUALITY}
          aria-hidden="true"
        />
        <Image
          key={current.id}
          fill
          className={cn(styles.full, isLoaded && styles.full__loaded)}
          src={buildImageUrl(current.imageId, "original")}
          alt={`Скриншот ${gameName}, ${index + 1} из ${total}`}
          sizes={VIEWER_SIZES}
          quality={IMAGE_QUALITY}
          loading="eager"
          onLoad={() => setLoadedId(current.id)}
        />
        {!isLoaded && <span className={styles.spinner} aria-hidden="true" />}
        <span className={styles.counter}>
          {index + 1} / {total}
        </span>
      </div>

      {/* Соседние кадры догружаются заранее, чтобы следующий клик не ждал сеть */}
      <div className={styles.preload} aria-hidden="true">
        {neighbours.map((shot) => (
          <Image
            key={shot.id}
            fill
            src={buildImageUrl(shot.imageId, "original")}
            alt=""
            sizes={VIEWER_SIZES}
            quality={IMAGE_QUALITY}
            loading="eager"
          />
        ))}
      </div>
    </GalleryControls>
  );
};

export default ScreenshotViewer;
