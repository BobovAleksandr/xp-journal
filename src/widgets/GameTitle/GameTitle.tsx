import { GAME_STATUS, GAME_TYPE } from "@/entities/game/model/constants";
import styles from "./GameTitle.module.scss";
import Chips from "@/shared/components/Chips/Chips";
import PageHeading from "@/shared/components/PageHeading/PageHeading";
import { TGameClient } from "@/entities/game/model/types";

type TGameTitle = Pick<TGameClient, "name" | "gameType" | "gameStatus">;

type GameTitleProps = TGameTitle & {
  className?: string;
};

// Основная игра — тип по умолчанию, плашкой его не отмечаем: она нужна для ремейков, DLC и т.п.
const DEFAULT_GAME_TYPE = "0";

const GameTitle = ({ name, gameType, gameStatus, className }: GameTitleProps) => {
  // IGDB отдаёт тип числом, ключи справочника — строки, поэтому сравниваем как строки
  const typeLabel = String(gameType) !== DEFAULT_GAME_TYPE ? GAME_TYPE[gameType] : undefined;
  const statusLabel = GAME_STATUS[gameStatus];

  return (
    <PageHeading
      className={className}
      aside={
        (typeLabel || statusLabel) && (
          <ul className={styles.chipses}>
            {typeLabel && (
              <li>
                <Chips variant="muted">{typeLabel}</Chips>
              </li>
            )}
            {statusLabel && (
              <li>
                <Chips variant="default">{statusLabel}</Chips>
              </li>
            )}
          </ul>
        )
      }
    >
      {name}
    </PageHeading>
  );
};

export default GameTitle;
