"use client";

import Dropdown from "@/shared/components/Dropdown/Dropdown";
import Dialog from "@/shared/components/Dialog/Dialog";
import { useIsMobile } from "@/shared/utils/useMediaQuery";
import Button from "@/shared/components/Button/Button";
import FilterIcon from "@/shared/assets/funnel.svg";
import { ReactNode } from "react";
import cn from "classnames";
import styles from "./Filter.module.scss";

type FilterProps = {
  children: ReactNode;
  className?: string;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  // Есть применённые фильтры — показываем индикатор на кнопке
  isActive?: boolean;
};

const Filter = ({ children, isOpen, onToggle, className, isActive = false }: FilterProps) => {
  const isMobile = useIsMobile();

  const trigger = (
    <span className={styles.trigger}>
      <Button variant="outline" icon={FilterIcon} collapseLabel aria-label="Фильтры">
        Фильтры
      </Button>
      {isActive && (
        <span className={styles.indicator} role="img" aria-label="Фильтры применены" />
      )}
    </span>
  );

  // На телефоне панель фильтров — шторка снизу на почти весь экран
  if (isMobile) {
    return (
      <>
        <div className={styles.sheet_trigger} onClick={() => onToggle(!isOpen)}>
          {trigger}
        </div>
        <Dialog sheet title="Фильтры" isOpen={isOpen} onClose={() => onToggle(false)} className={styles.sheet}>
          {children}
        </Dialog>
      </>
    );
  }

  return (
    <Dropdown
      onToggle={onToggle}
      isOpen={isOpen}
      className={cn(styles.filter, className)}
      trigger={trigger}
    >
      {children}
    </Dropdown>
  );
};

export default Filter;
