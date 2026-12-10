import { ComponentType, HTMLAttributes, SVGProps } from "react";
import styles from "./Button.module.scss";
import cn from "classnames";
import Link from "next/link";

type ButtonVariant = "default" | "outline" | "light";

type ButtonProps = {
  children: React.ReactNode;
  className?: string;
  variant: ButtonVariant;
  type?: "button" | "submit" | "reset";
  as?: "button" | "internalLink" | "externalLink";
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  href?: string;
  // Показывает лоадер вместо содержимого и блокирует кнопку; размер и цвета не меняются
  loading?: boolean;
  // На телефоне остаётся только иконка (подпись скрыта визуально, но читается скринридером)
  collapseLabel?: boolean;
} & Omit<HTMLAttributes<HTMLButtonElement | HTMLAnchorElement>, "href"> & {
  disabled?: boolean;
};

const Button = ({
  children,
  className,
  variant,
  icon,
  as = "button",
  href,
  type = "button",
  loading = false,
  collapseLabel = false,
  disabled,
  ...rest
}: ButtonProps) => {
  const Icon = icon;

  const buttonClassName = cn(
    styles.button,
    styles[variant],
    loading && styles.loading,
    collapseLabel && icon && styles.collapsible,
    className
  );
  const spinner = loading ? <span className={styles.spinner} aria-hidden /> : null;
  const label = collapseLabel && icon ? <span className={styles.label}>{children}</span> : children;
  const buttonIcon = Icon ? (
    <Icon width="1em" height="1em" className={styles.icon} />
  ) : null;

  if (as === "internalLink") {
    return (
      <Link href={href ?? ""} className={buttonClassName} {...rest}>
        {buttonIcon}
        {label}
        {spinner}
      </Link>
    );
  }

  if (as === "externalLink") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClassName}
        {...rest}
      >
        {buttonIcon}
        {label}
        {spinner}
      </a>
    );
  }

  return (
    <button
      className={buttonClassName}
      type={type}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {buttonIcon}
      {label}
      {spinner}
    </button>
  );
};

export default Button;
