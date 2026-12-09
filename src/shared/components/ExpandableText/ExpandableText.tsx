"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import cn from "classnames";
import styles from "./ExpandableText.module.scss";

type ExpandableTextProps = {
  children: ReactNode;
  // Сколько строк показывать в свёрнутом виде
  lines?: number;
  className?: string;
};

// Длинный текст: свёрнут до нескольких строк, кнопка появляется, только если он не помещается
const ExpandableText = ({ children, lines = 3, className }: ExpandableTextProps) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element || isExpanded) return;

    const measure = () => setIsOverflowing(element.scrollHeight - element.clientHeight > 1);

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children, isExpanded]);

  return (
    <div className={styles.root}>
      <p
        ref={textRef}
        className={cn(styles.text, className, { [styles.text__clamped]: !isExpanded })}
        style={{ "--lines": lines } as React.CSSProperties}
      >
        {children}
      </p>
      {isOverflowing && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((value) => !value)}
        >
          {isExpanded ? "Свернуть" : "Читать полностью"}
        </button>
      )}
    </div>
  );
};

export default ExpandableText;
