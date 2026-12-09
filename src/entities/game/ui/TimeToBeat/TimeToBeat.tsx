import styles from "./TimeToBeat.module.scss";
import formatDuration from "@/shared/utils/formatDuration";
import type { TTimeToBeat } from "@/entities/game/model/types";

type TimeToBeatProps = {
  time: TTimeToBeat;
};

const ROWS: { key: keyof TTimeToBeat; title: string }[] = [
  { key: "hastily", title: "Быстро" },
  { key: "normally", title: "Обычно" },
  { key: "completely", title: "100%" },
];

// Время прохождения: полоски, длина которых пропорциональна часам, чтобы разницу видно сразу
const TimeToBeat = ({ time }: TimeToBeatProps) => {
  const rows = ROWS.flatMap(({ key, title }) =>
    time[key] ? [{ key, title, seconds: time[key] as number }] : []
  );

  if (rows.length === 0) return null;

  const longest = Math.max(...rows.map((row) => row.seconds));

  return (
    <ul className={styles.time}>
      {rows.map(({ key, title, seconds }) => (
        <li key={key} className={styles.row}>
          <span className={styles.title}>{title}</span>
          <span className={styles.track} aria-hidden="true">
            <span
              className={styles.bar}
              style={{ width: `${Math.max(8, (seconds / longest) * 100)}%` }}
            />
          </span>
          <span className={styles.value}>{formatDuration(seconds)}</span>
        </li>
      ))}
    </ul>
  );
};

export default TimeToBeat;
