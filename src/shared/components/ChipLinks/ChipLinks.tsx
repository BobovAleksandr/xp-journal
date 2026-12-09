"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import Link from "next/link";
import styles from "./ChipLinks.module.scss";
import Chips from "../Chips/Chips";

const COLLAPSED_ROWS = 2;

type TTooltip = { text: string; x: number; y: number };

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
  const [tooltip, setTooltip] = useState<TTooltip | null>(null);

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

  // Подсказка с полным названием нужна, только если чипс обрезан многоточием.
  // Рисуем её через fixed: список обрезает содержимое (overflow: hidden), и обычная подсказка бы пропала
  const showTooltip = (event: SyntheticEvent<HTMLElement>, text: string) => {
    const chip = event.currentTarget.firstElementChild as HTMLElement | null;
    if (!chip || chip.scrollWidth <= chip.clientWidth) return;

    const rect = chip.getBoundingClientRect();
    setTooltip({ text, x: rect.left + rect.width / 2, y: rect.top });
  };
  const hideTooltip = () => setTooltip(null);

  useEffect(() => {
    if (!tooltip) return;
    window.addEventListener("scroll", hideTooltip, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", hideTooltip, { capture: true });
  }, [tooltip]);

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
            <Link
              href={href}
              className={styles.link}
              onMouseEnter={(event) => showTooltip(event, children)}
              onMouseLeave={hideTooltip}
              onFocus={(event) => showTooltip(event, children)}
              onBlur={hideTooltip}
            >
              <Chips variant="outline" className={styles.chip}>
                {children}
              </Chips>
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

      {tooltip && (
        <span
          role="tooltip"
          className={styles.tooltip}
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.text}
        </span>
      )}
    </div>
  );
};

export default ChipLinks;
