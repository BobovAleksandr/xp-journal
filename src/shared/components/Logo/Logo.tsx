import Link from "next/link";
import styles from "./Logo.module.scss";
import cn from "classnames";
import { PUBLIC_ROUTES } from "@/app/constants";
import LogoMark from "@/shared/assets/logo.svg";
import { Span } from "@/shared/components/Typography/Typography";

type LogoProps = {
  className?: string;
};

const Logo = ({ className }: LogoProps) => {
  return (
    <Link href={PUBLIC_ROUTES.HOME} className={cn(styles.logo, className)}>
      <LogoMark className={styles.logo_mark} role="img" aria-label="Логотип XP Journal" />
      <Span className={styles.logo_text}>XP Journal</Span>
    </Link>
  );
};

export default Logo;
