import cn from "classnames";
import controlsStyles from "../GameControls/GameControls.module.scss";
import ratingStyles from "@/entities/game/ui/GameRating/GameRating.module.scss";
import styles from "./GameUserControlsSkeleton.module.scss";
import { MAXIMUM_GAME_RATING } from "@/entities/game/model/constants";

type GameUserControlsSkeletonProps = {
  isReleased: boolean;
};

// Повторяет раскладку GameControls на тех же классах: подпись и шкала оценки (только у вышедших игр),
// кнопка коллекции и выбор статуса. Заметка-цитата в скелетоне не показывается: есть ли она, ещё неизвестно
const GameUserControlsSkeleton = ({ isReleased }: GameUserControlsSkeletonProps) => {
  return (
    <section
      className={cn(controlsStyles.game_controls, styles.root)}
      aria-hidden="true"
      data-testid="game-controls-skeleton"
    >
      <div className={controlsStyles.game_controls_main}>
        <div className={controlsStyles.game_controls_left}>
          {isReleased && (
            <div className={ratingStyles.group}>
              <div className={ratingStyles.main}>
                <div className={ratingStyles.header}>
                  <span className={cn(ratingStyles.label, styles.label)}>&nbsp;</span>
                </div>
                <ul className={ratingStyles.scale}>
                  {Array.from({ length: MAXIMUM_GAME_RATING }, (_, index) => (
                    <li key={index} className={ratingStyles.item}>
                      <span className={styles.segment} />
                    </li>
                  ))}
                </ul>
              </div>
              <span className={styles.reset} />
            </div>
          )}
          <div className={controlsStyles.game_controls_actions}>
            <span className={styles.button} />
            <span className={styles.select} />
            <span className={styles.icon} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default GameUserControlsSkeleton;
