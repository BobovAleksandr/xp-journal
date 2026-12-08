"use client";

import styles from "./GameControls.module.scss";
import cn from "classnames";
import { TUserGameStatusKey } from "@/entities/game/model/constants";
import StatusSelect from "@/entities/game/ui/StatusSelect/StatusSelect";
import GameInCollectionControls from "@/entities/game/ui/GameInCollectionControls/GameInCollectionControls";
import { useEffect, useReducer } from "react";
import { setCachedUserGame } from "@/entities/game/model/userGameCache";
import { addUserGame } from "@/shared/api/toDb/addUserGame";
import deleteUserGame from "@/shared/api/toDb/deleteUserGame";
import { updateUserGame } from "@/shared/api/toDb/updateUserGame";
import gameReducer, { TGamePayload } from "./hooks/gameReducer";
import GameRating from "@/entities/game/ui/GameRating/GameRating";

type GameControlsProps = {
  className?: string;
  rating: number;
  status: TUserGameStatusKey;
  inCollection: boolean;
  isReleased: boolean;
  daysToRelease?: number;
  gameId?: number;
};

export type TGameState = {
  inCollection: boolean;
  status: TUserGameStatusKey;
  rating: number;
  error?: string;
};

const GameControls = ({
  rating,
  status,
  inCollection,
  isReleased,
  className,
  gameId,
}: GameControlsProps) => {
  const initialGameState: TGameState = {
    inCollection,
    status,
    rating,
    error: "",
  };

  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);

  // Запоминаем актуальное состояние: при следующем заходе на страницу игры оно покажется сразу
  useEffect(() => {
    if (gameId === undefined) return;
    setCachedUserGame(gameId, {
      loggedIn: true,
      inCollection: gameState.inCollection,
      status: gameState.status,
      rating: gameState.rating,
    });
  }, [gameId, gameState.inCollection, gameState.status, gameState.rating]);

  const addedInCollection = isReleased && gameState.inCollection;

  const handleUpdateGame = async (action: TGamePayload) => {
    const prev = gameState;

    // локальный оптимистичный апдейт
    dispatch(action);

    try {
      if (action.action === "add" && !prev.inCollection) {
        const added = await addUserGame(String(gameId));
        dispatch({ action: "update", payload: added });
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
        dispatch({ action: "update", payload: updated });
      }
    } catch {
      // откат оптимистичного апдейта к состоянию до действия
      dispatch({
        action: "reset",
        payload: {
          inCollection: prev.inCollection,
          status: prev.status,
          rating: prev.rating,
        },
      });
    }
  };

  return (
    <section className={cn(styles.game_controls, className)}>
      {addedInCollection && (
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
      </div>
    </section>
  );
};

export default GameControls;
