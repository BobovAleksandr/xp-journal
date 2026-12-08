"use client";

import { useReducer, useRef, useState } from "react";
import cn from "classnames";
import styles from "./GameHeroControls.module.scss";
import Dropdown from "@/shared/components/Dropdown/Dropdown";
import MenuItem from "@/shared/components/MenuItem/MenuItem";
import ChevronDown from "@/shared/assets/chevron-down.svg";
import StarIcon from "@/shared/assets/star.svg";
import StarFillIcon from "@/shared/assets/star-fill.svg";
import {
  BEFORE_RELEASE_STATUSES,
  MAXIMUM_GAME_RATING,
  STATUS_KEYS,
  TUserGameStatusKey,
  USER_GAME_STATUSES,
} from "@/entities/game/model/constants";
import gameReducer, {
  TGamePayload,
} from "@/widgets/GameControls/hooks/gameReducer";
import type { TGameState } from "@/widgets/GameControls/GameControls";
import { addUserGame } from "@/shared/api/toDb/addUserGame";
import deleteUserGame from "@/shared/api/toDb/deleteUserGame";
import { updateUserGame } from "@/shared/api/toDb/updateUserGame";

type GameHeroControlsProps = {
  gameId: number;
  isReleased: boolean;
  inCollection: boolean;
  status: TUserGameStatusKey;
  rating: number;
};

const GameHeroControls = ({
  gameId,
  isReleased,
  inCollection,
  status,
  rating,
}: GameHeroControlsProps) => {
  const [state, dispatch] = useReducer(gameReducer, {
    inCollection,
    status,
    rating,
    platinum: false,
  } satisfies TGameState);
  // Номер последнего действия: устаревший ответ сервера не должен затирать более свежий выбор
  const lastActionId = useRef(0);
  const [isStatusOpen, setStatusOpen] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const availableStatuses = isReleased
    ? STATUS_KEYS
    : STATUS_KEYS.filter((key) => BEFORE_RELEASE_STATUSES.includes(key));

  const handleAction = async (action: TGamePayload) => {
    const prev = state;
    const actionId = ++lastActionId.current;
    const isLatest = () => actionId === lastActionId.current;
    dispatch(action);

    try {
      if (action.action === "add" && !prev.inCollection) {
        const added = await addUserGame(String(gameId));
        if (isLatest()) dispatch({ action: "update", payload: added });
      }

      if (action.action === "delete" && prev.inCollection) {
        await deleteUserGame(String(gameId));
      }

      if (action.action === "update") {
        const updated = await updateUserGame(
          String(gameId),
          action.payload?.rating ?? prev.rating,
          action.payload?.status ?? prev.status
        );
        if (isLatest()) dispatch({ action: "update", payload: updated });
      }
    } catch {
      // Откатываем только последнее действие, иначе откатили бы и более новый выбор
      if (!isLatest()) return;
      dispatch({
        action: "reset",
        payload: {
          inCollection: prev.inCollection,
          status: prev.status,
          rating: prev.rating,
          platinum: prev.platinum,
        },
      });
    }
  };

  if (!state.inCollection) {
    return (
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => handleAction({ action: "add" })}
        >
          Добавить в коллекцию
        </button>
      </div>
    );
  }

  const shownRating = hoverRating || state.rating;

  return (
    <div className={styles.controls}>
      <span className={styles.in_collection}>В коллекции</span>

      <Dropdown
        isOpen={isStatusOpen}
        onToggle={setStatusOpen}
        trigger={
          <button type="button" className={styles.status}>
            <span
              className={styles.dot}
              style={{ backgroundColor: `var(--status-${state.status})` }}
            />
            {USER_GAME_STATUSES[state.status].value}
            <ChevronDown className={styles.chevron} width={16} height={16} />
          </button>
        }
      >
        {availableStatuses.map((key) => (
          <MenuItem
            key={key}
            as="button"
            onClick={() => {
              setStatusOpen(false);
              handleAction({ action: "update", payload: { status: key } });
            }}
          >
            {USER_GAME_STATUSES[key].value}
          </MenuItem>
        ))}
      </Dropdown>

      {isReleased && (
        <div
          className={styles.rating}
          onMouseLeave={() => setHoverRating(0)}
          role="radiogroup"
          aria-label="Оценка"
        >
          {Array.from({ length: MAXIMUM_GAME_RATING }, (_, index) => {
            const value = index + 1;
            const Icon = shownRating >= value ? StarFillIcon : StarIcon;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={state.rating === value}
                title={String(value)}
                className={cn(styles.star, {
                  [styles.star__filled]: shownRating >= value,
                })}
                onMouseEnter={() => setHoverRating(value)}
                onClick={() =>
                  handleAction({
                    action: "update",
                    // повторный клик по текущей оценке сбрасывает её
                    payload: { rating: state.rating === value ? 0 : value },
                  })
                }
              >
                <Icon width={26} height={26} />
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className={styles.remove}
        onClick={() => handleAction({ action: "delete" })}
      >
        Убрать
      </button>
    </div>
  );
};

export default GameHeroControls;
