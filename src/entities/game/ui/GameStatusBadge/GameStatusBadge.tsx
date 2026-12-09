import cn from "classnames";
import styles from "./GameStatusBadge.module.scss";
import {
  TUserGameStatusKey,
  USER_GAME_STATUSES,
} from "@/entities/game/model/constants";

type GameStatusBadgeProps = {
  status: TUserGameStatusKey;
  className?: string;
};

// Закладка на постере: игра в коллекции пользователя, на значке — её статус
const GameStatusBadge = ({ status, className }: GameStatusBadgeProps) => {
  const { value, icon: Icon } = USER_GAME_STATUSES[status];

  return (
    <span
      role="img"
      aria-label={`В коллекции: ${value}`}
      title={value}
      className={cn(styles.badge, className)}
      style={{ color: `var(--status-${status})` }}
    >
      <span className={styles.ribbon}>
        <Icon width={20} height={20} aria-hidden="true" />
      </span>
    </span>
  );
};

export default GameStatusBadge;
