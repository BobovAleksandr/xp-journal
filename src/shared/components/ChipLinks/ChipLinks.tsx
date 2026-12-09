"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./ChipLinks.module.scss";
import Chips from "../Chips/Chips";

const COLLAPSED_ROWS = 2;

type TChipLink = {
  children: string;
  href: string;
};

type ChipLinksProps = {
  links: TChipLink[];
};

// Список чипсов-ссылок: в свёрнутом виде показывает два ряда, остальное прячет за «Показать ещё»
const ChipLinks = ({ links }: ChipLinksProps) => {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number>();
  const [hiddenCount, setHiddenCount] = useState(0);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const rowTops = [...new Set(items.map((item) => item.offsetTop))];

    if (rowTops.length <= COLLAPSED_ROWS) {
      setCollapsedHeight(undefined);
      setHiddenCount(0);
      return;
    }

    const rowGap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const firstHiddenTop = rowTops[COLLAPSED_ROWS];

    setCollapsedHeight(firstHiddenTop - rowTops[0] - rowGap);
    setHiddenCount(items.filter((item) => item.offsetTop >= firstHiddenTop).length);
  }, []);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure, links]);

  const isCollapsed = collapsedHeight !== undefined && !isExpanded;

  return (
    <div className={styles.chip_links}>
      <ul
        ref={listRef}
        id={listId}
        className={styles.list}
        style={isCollapsed ? { maxHeight: collapsedHeight } : undefined}
      >
        {links.map(({ href, children }) => (
          <li key={href}>
            <Link href={href} className={styles.link}>
              <Chips variant="outline">{children}</Chips>
            </Link>
          </li>
        ))}
      </ul>

      {collapsedHeight !== undefined && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={() => setIsExpanded((value) => !value)}
        >
          {isExpanded ? "Скрыть" : `Показать ещё ${hiddenCount}`}
        </button>
      )}
    </div>
  );
};

export default ChipLinks;
