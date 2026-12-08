"use client";

import Dropdown from "@/shared/components/Dropdown/Dropdown";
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
  
  return (
    <Dropdown
      onToggle={onToggle}
      isOpen={isOpen}
      className={cn(styles.filter, className)}
      trigger={
        <span className={styles.trigger}>
          <Button variant="outline" icon={FilterIcon}>
            Фильтры
          </Button>
          {isActive && (
            <span className={styles.indicator} role="img" aria-label="Фильтры применены" />
          )}
        </span>
      }
    >
      {children}
    </Dropdown>
  );
};

export default Filter;
