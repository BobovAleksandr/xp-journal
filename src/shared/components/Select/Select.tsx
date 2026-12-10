"use client";

import Button from "../Button/Button";
import Dropdown from "../Dropdown/Dropdown";
import styles from "./Select.module.scss";
import cn from "classnames";
import MenuItem from "../MenuItem/MenuItem";
import ChevronDown from "@/shared/assets/chevron-down.svg";
import { ComponentType, SVGProps, useState } from "react";

export type TSelectConfig<Tkey extends string> = Record<
  Tkey,
  { title: string; icon?: ComponentType<SVGProps<SVGSVGElement>> }
>;

type SelectProps<Tkey extends string> = {
  className?: string;
  defaultValue?: Tkey;
  selectOptions: TSelectConfig<Tkey>;
  onChange: (value: Tkey) => void;
  onToggle: (open: boolean) => void;
  isOpen: boolean;
  // Заголовок шторки на телефоне
  sheetTitle?: string;
};

const Select = <Tkey extends string>({
  selectOptions,
  defaultValue,
  onChange,
  className,
  onToggle,
  isOpen,
  sheetTitle = "Выбор",
}: SelectProps<Tkey>) => {
  const [currentValue, setCurrentValue] = useState<Tkey | null>(
    defaultValue ?? null
  );

  const optionsValues = Object.keys(selectOptions) as Tkey[];

  const handleStatusChange = (status: Tkey) => {
    setCurrentValue(status);
    onChange?.(status);
  };

  return (
    <>
      <Dropdown
        isOpen={isOpen}
        onToggle={onToggle}
        sheetTitle={sheetTitle}
        trigger={
          <Button
            icon={currentValue ? selectOptions[currentValue].icon : undefined}
            variant="outline"
            className={cn(styles.trigger_button, className)}
          >
            {currentValue ? selectOptions[currentValue].title : "Выбрать..."}
            <ChevronDown width="1em" height="1em" aria-hidden="true" />
          </Button>
        }
      >
        {optionsValues.map((option: Tkey) => (
          <MenuItem
            as="button"
            icon={selectOptions[option].icon}
            key={option}
            className={styles.item}
            onClick={() => {
              handleStatusChange(option);
            }}
          >
            {selectOptions[option].title}
          </MenuItem>
        ))}
      </Dropdown>
    </>
  );
};

export default Select;
