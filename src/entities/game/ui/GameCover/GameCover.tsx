import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import styles from "./GameCover.module.scss";
import cn from "classnames";
import Image from "next/image";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";

// Размеры width/height задают только пропорции. Страница игры грузит оригинал: Next сам режет его
// под нужную ширину (srcset по sizes, с запасом x2 для ретины).
// Карточки в лентах и сетках берут cover_big_2x (528x704): у части игр оригинал 4400x5900 (52 МБ),
// Next отдаёт такой файл без сжатия, и страница с лентой виснет на декодировании.
// sizes повторяют ширину обложки в вёрстке (карточка 220px, на телефоне колонка сетки; страница игры 464/320/288px)
const COVER_CONFIG = {
  mainPage: {
    width: 220,
    height: 300,
    sizes: "(max-width: 767px) 45vw, 220px",
  },
  gamePage: {
    width: 464,
    height: 633,
    sizes: "(max-width: 767px) 288px, (max-width: 1279px) 320px, 464px",
  },
} as const;

type Variant = keyof typeof COVER_CONFIG;

type GameCoverProps = {
  className?: string;
  variant: Variant;
  name: string;
  cover?: string;
  // Ширина обложки в вёрстке, если она отличается от обычной для варианта
  sizes?: string;
};

const GameCover = ({ name, cover, className, variant, sizes }: GameCoverProps) => {
  const { width, height, sizes: defaultSizes } = COVER_CONFIG[variant];
  return (
    <Image
      className={cn(styles.image, className)}
      src={
        cover
          ? buildImageUrl(cover, variant === "mainPage" ? "cover_big_2x" : "original")
          : "/images/Image-error-placeholder.jpg"
      }
      width={width}
      height={height}
      sizes={sizes ?? defaultSizes}
      quality={IMAGE_QUALITY}
      alt={name}
      priority={variant === "gamePage"}
    />
  );
};

export default GameCover;
