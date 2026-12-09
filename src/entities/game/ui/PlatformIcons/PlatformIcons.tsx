import type { ComponentType, SVGProps } from "react";
import PcIcon from "./icons/pc.svg";
import PlaystationIcon from "./icons/playstation.svg";
import XboxIcon from "./icons/xbox.svg";
import NintendoIcon from "./icons/nintendo.svg";
import MobileIcon from "./icons/mobile.svg";
import OtherIcon from "./icons/other.svg";
import styles from "./PlatformIcons.module.scss";
import type { TPltaform } from "@/entities/game/model/types";
import convertDate from "@/shared/utils/convertDate";
import { PLATFORMS } from "@/entities/game/model/constants";
import {
  getPlatformFamily,
  PLATFORM_FAMILY_ORDER,
  PLATFORM_FAMILY_TITLES,
  type TPlatformFamily,
} from "./platformFamilies";

type PlatformIconsProps = {
  platforms: TPltaform[];
  // Дата выхода на каждой платформе: id платформы → unix-время
  releases?: Record<string, number>;
};

const ICONS: Record<TPlatformFamily, ComponentType<SVGProps<SVGSVGElement>>> = {
  pc: PcIcon,
  playstation: PlaystationIcon,
  xbox: XboxIcon,
  nintendo: NintendoIcon,
  mobile: MobileIcon,
  other: OtherIcon,
};

// Платформы игры иконками семейств: ПК, PlayStation, Xbox, Nintendo, мобильные, остальные (геймпад).
// По наведению и фокусу — подсказка со списком платформ семейства и датой выхода на каждой
const PlatformIcons = ({ platforms, releases }: PlatformIconsProps) => {
  const groups = new Map<TPlatformFamily, { name: string; date?: number }[]>();

  platforms.forEach((platform) => {
    const family = getPlatformFamily(platform.name);
    const name = PLATFORMS[String(platform.id) as keyof typeof PLATFORMS] ?? platform.name;
    const date = releases?.[String(platform.id)];
    groups.set(family, [...(groups.get(family) ?? []), { name, date }]);
  });

  const families = PLATFORM_FAMILY_ORDER.filter((family) => groups.has(family));

  return (
    <ul className={styles.platforms}>
      {families.map((family) => {
        const Icon = ICONS[family];
        const items = groups.get(family)!;
        const label = `${PLATFORM_FAMILY_TITLES[family]}: ${items
          .map(({ name, date }) => (date ? `${name}, ${convertDate(date)}` : name))
          .join("; ")}`;

        return (
          <li key={family} className={styles.platform}>
            <span role="img" aria-label={label} tabIndex={0} className={styles.icon}>
              <Icon width="1.5rem" height="1.5rem" />
            </span>
            <span className={styles.tooltip} aria-hidden>
              {items.map(({ name, date }) => (
                <span key={name} className={styles.tooltip_row}>
                  <span>{name}</span>
                  <span className={styles.tooltip_date}>{date ? convertDate(date) : "—"}</span>
                </span>
              ))}
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default PlatformIcons;
