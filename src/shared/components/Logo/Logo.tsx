import Link from "next/link";
import styles from "./Logo.module.scss";
import cn from "classnames";
import { PUBLIC_ROUTES } from "@/app/constants";
import Image from "next/image";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import { Span } from "@/shared/components/Typography/Typography";

type LogoProps = {
  className?: string;
};

const Logo = ({ className }: LogoProps) => {
  return (
    <Link href={PUBLIC_ROUTES.HOME} className={cn(styles.logo, className)}>
      <Image
        priority
        alt="Логотип XP Journal"
        src="/images/logo.png"
        width={38}
        height={38}
        quality={IMAGE_QUALITY}
      />
      <Span className={styles.logo_text}>XP Journal</Span>
    </Link>
  );
};

export default Logo;
