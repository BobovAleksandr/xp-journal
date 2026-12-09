"use client";

import styles from "./GameControls.module.scss";
import cn from "classnames";
import { isRatedStatus, TUserGameStatusKey } from "@/entities/game/model/constants";
import StatusSelect from "@/entities/game/ui/StatusSelect/StatusSelect";
import GameInCollectionControls from "@/entities/game/ui/GameInCollectionControls/GameInCollectionControls";
import { useEffect, useReducer, useRef } from "react";
import { setCachedUserGame } from "@/entities/game/model/userGameCache";
import { addUserGame } from "@/shared/api/toDb/addUserGame";
import deleteUserGame from "@/shared/api/toDb/deleteUserGame";
import { updateUserGame } from "@/shared/api/toDb/updateUserGame";
import gameReducer, { TGamePayload } from "./hooks/gameReducer";
import PlatinumToggle from "@/entities/game/ui/PlatinumToggle/PlatinumToggle";
import GameRating from "@/entities/game/ui/GameRating/GameRating";

type GameControlsProps = {
  className?: string;
  rating: number;
  status: TUserGameStatusKey;
  platinum?: boolean;
  inCollection: boolean;
  isReleased: boolean;
  daysToRelease?: number;
  gameId?: number;
};

export type TGameState = {
  inCollection: boolean;
  status: TUserGameStatusKey;
  rating: number;
  platinum: boolean;
  error?: string;
};

const GameControls = ({
  rating,
  status,
  platinum = false,
  inCollection,
  isReleased,
  className,
  gameId,
}: GameControlsProps) => {
  const initialGameState: TGameState = {
    inCollection,
    status,
    rating,
    platinum,
    error: "",
  };

  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);

  // Номер последнего действия. Ответ сервера применяем, только если после этого действия
  // пользователь ничего не менял: иначе устаревший ответ (например, на смену статуса)
  // затрёт свежий выбор (оценку, поставленную сразу после статуса)
  const lastActionId = useRef(0);

  // Запоминаем актуальное состояние: при следующем заходе на страницу игры оно покажется сразу
  useEffect(() => {
    if (gameId === undefined) return;
    setCachedUserGame(gameId, {
      loggedIn: true,
      inCollection: gameState.inCollection,
      status: gameState.status,
      rating: gameState.rating,
      platinum: gameState.platinum,
    });
  }, [
    gameId,
    gameState.inCollection,
    gameState.status,
    gameState.rating,
    gameState.platinum,
  ]);

  const addedInCollection = isReleased && gameState.inCollection;

  const handleUpdateGame = async (action: TGamePayload) => {
    const prev = gameState;
    const actionId = ++lastActionId.current;
    const isLatest = () => actionId === lastActionId.current;

    // локальный оптимистичный апдейт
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
          action.payload?.status ?? prev.status,
          action.payload?.platinum ?? prev.platinum
        );
        if (isLatest()) dispatch({ action: "update", payload: updated });
      }
    } catch {
      // Откат только если действие последнее: иначе откатили бы и более новый выбор пользователя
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

  return (
    <section className={cn(styles.game_controls, className)}>
      {addedInCollection && isRatedStatus(gameState.status) && (
        <GameRating rating={gameState.rating} action={handleUpdateGame} />
      )}
      <div className={styles.game_controls_actions}>
        <GameInCollectionControls
          inCollection={gameState.inCollection}
          action={handleUpdateGame}
        />
        {gameState.inCollection && (
          <StatusSelect status={gameState.status} action={handleUpdateGame} isReleased={isReleased}/>
        )}
        {addedInCollection && gameState.status === "completed" && (
          <PlatinumToggle platinum={gameState.platinum} action={handleUpdateGame} />
        )}
      </div>
    </section>
  );
};

export default GameControls;
