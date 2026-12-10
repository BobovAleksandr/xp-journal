import Link from "next/link";
import Image from "next/image";
import cn from "classnames";
import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import styles from "./Screenshot.module.scss";

// Ширина миниатюры в вёрстке: полная на телефоне, 464px на десктопе. Лайтбокс берёт те же sizes для превью
// из кэша, поэтому адрес картинки совпадает
export const SCREENSHOT_THUMB_SIZES = "(max-width: 767px) calc(100vw - 32px), 464px";

type ScreenshotProps = {
  imageId: string;
  alt: string;
  // Адрес скриншота в лайтбоксе: со страницы игры он открывается окном поверх неё
  href: string;
  className?: string;
};

const Screenshot = ({ imageId, alt, href, className }: ScreenshotProps) => {
  return (
    <Link href={href} scroll={false} className={styles.link}>
      <Image
        width={464}
        height={261}
        src={buildImageUrl(imageId, "original")}
        alt={alt}
        sizes={SCREENSHOT_THUMB_SIZES}
        quality={IMAGE_QUALITY}
        className={cn(styles.screenshot, className)}
      />
    </Link>
  );
};

export default Screenshot;
