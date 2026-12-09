import type { ReactNode } from "react";
import cn from "classnames";
import styles from "./PageHeading.module.scss";
import BackButton from "@/shared/components/BackButton/BackButton";
import { H1 } from "@/shared/components/Typography/Typography";

type PageHeadingProps = {
  children: ReactNode;
  // Плашки справа от названия (тип, статус)
  aside?: ReactNode;
  className?: string;
};

// Заголовок страницы одной строкой: стрелка «Назад», название, плашки
const PageHeading = ({ children, aside, className }: PageHeadingProps) => {
  return (
    <header className={cn(styles.heading, className)}>
      <BackButton />
      <H1 className={styles.title}>{children}</H1>
      {aside}
    </header>
  );
};

export default PageHeading;
