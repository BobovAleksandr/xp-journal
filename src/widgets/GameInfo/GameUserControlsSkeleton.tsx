import cn from "classnames";
import controlsStyles from "../GameControls/GameControls.module.scss";
import styles from "./GameUserControlsSkeleton.module.scss";
import { MAXIMUM_GAME_RATING } from "@/entities/game/model/constants";

type GameUserControlsSkeletonProps = {
  isReleased: boolean;
};

// Повторяет раскладку GameControls: звёзды (только у вышедших игр), кнопка коллекции и выбор статуса
const GameUserControlsSkeleton = ({ isReleased }: GameUserControlsSkeletonProps) => {
  return (
    <section
      className={cn(controlsStyles.game_controls, styles.root)}
      aria-hidden="true"
      data-testid="game-controls-skeleton"
    >
      {isReleased && (
        <div className={styles.stars}>
          {Array.from({ length: MAXIMUM_GAME_RATING }, (_, index) => (
            <span key={index} className={styles.star} />
          ))}
        </div>
      )}
      <div className={controlsStyles.game_controls_actions}>
        <span className={styles.button} />
        <span className={styles.select} />
      </div>
    </section>
  );
};

export default GameUserControlsSkeleton;
