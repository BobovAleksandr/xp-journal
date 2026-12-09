"use client";

import { useRouter } from "next/navigation";
import cn from "classnames";
import styles from "./BackButton.module.scss";
import Button from "@/shared/components/Button/Button";
import ChevronLeft from "@/shared/assets/chevron-left.svg";

type BackButtonProps = {
  className?: string;
  // Куда идти, если истории браузера нет (страницу открыли по прямой ссылке)
  fallbackHref?: string;
};

// Кнопка-стрелка: подпись «Назад» только для скринридеров и подсказки, чтобы не занимать место
const BackButton = ({ className, fallbackHref = "/games/" }: BackButtonProps) => {
  const router = useRouter();

  const handleClick = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <Button
      variant="outline"
      icon={ChevronLeft}
      onClick={handleClick}
      title="Назад"
      className={cn(styles.back, className)}
    >
      <span className={styles.label}>Назад</span>
    </Button>
  );
};

export default BackButton;
