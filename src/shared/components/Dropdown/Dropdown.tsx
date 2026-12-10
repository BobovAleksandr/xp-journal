"use client";

import styles from "./Dropdown.module.scss";
import cn from "classnames";
import Menu from "@/shared/components/MenuContainer/MenuContainer";
import { ReactNode, useEffect, useRef } from "react";
import Dialog from "@/shared/components/Dialog/Dialog";
import { useIsMobile } from "@/shared/utils/useMediaQuery";

type DropdownProps = {
  className?: string;
  trigger: ReactNode;
  children: ReactNode;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  // На телефоне меню открывается шторкой снизу с этим заголовком (выпадающее меню у края экрана не помещается)
  sheetTitle?: string;
};

const Dropdown = ({
  children,
  trigger,
  className,
  isOpen,
  onToggle,
  sheetTitle,
}: DropdownProps) => {
  const isMobile = useIsMobile();
  const asSheet = isMobile && sheetTitle !== undefined;

  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Шторка закрывается сама (подложкой и свайпом)
    if (!isOpen || asSheet) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        onToggle(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onToggle, asSheet]);

  return (
    <div ref={rootRef} className={cn(styles.dropdown, className)}>
      <div onClick={() => onToggle(!isOpen)} className={styles.trigger}>
        {trigger}
      </div>
      {asSheet ? (
        <Dialog sheet title={sheetTitle} isOpen={isOpen} onClose={() => onToggle(false)}>
          {/* Выбрали пункт или перешли по ссылке — шторка закрывается */}
          <div
            className={styles.sheet_menu}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a, button")) onToggle(false);
            }}
          >
            <Menu>{children}</Menu>
          </div>
        </Dialog>
      ) : (
        isOpen && <Menu className={styles.dropdown_menu}>{children}</Menu>
      )}
    </div>
  );
};

export default Dropdown;
