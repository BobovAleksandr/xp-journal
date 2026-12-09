"use client";

import styles from "./GameControls.module.scss";
import cn from "classnames";
import { isRatedStatus, TUserGameStatusKey } from "@/entities/game/model/constants";
import StatusSelect from "@/entities/game/ui/StatusSelect/StatusSelect";
import GameInCollectionControls from "@/entities/game/ui/GameInCollectionControls/GameInCollectionControls";
import { useEffect, useReducer, useRef, useState } from "react";
import { setCachedUserGame } from "@/entities/game/model/userGameCache";
import { addUserGame } from "@/shared/api/toDb/addUserGame";
import deleteUserGame from "@/shared/api/toDb/deleteUserGame";
import { updateUserGame } from "@/shared/api/toDb/updateUserGame";
import gameReducer, { TGamePayload } from "./hooks/gameReducer";
import PlatinumToggle from "@/entities/game/ui/PlatinumToggle/PlatinumToggle";
import GameNote from "@/entities/game/ui/GameNote/GameNote";
import { updateUserGameNote } from "@/shared/api/toDb/updateUserGameNote";
import CompletionDate from "@/entities/game/ui/CompletionDate/CompletionDate";
import { updateUserGameCompletedAt } from "@/shared/api/toDb/updateUserGameCompletedAt";
import { todayIso } from "@/shared/components/Calendar/dateUtils";
import GameRating from "@/entities/game/ui/GameRating/GameRating";

type GameControlsProps = {
  className?: string;
  rating: number;
  status: TUserGameStatusKey;
  platinum?: boolean;
  note?: string;
  completedAt?: string;
  gameName?: string;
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
  note: initialNote = "",
  completedAt: initialCompletedAt = "",
  gameName,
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
  const [note, setNote] = useState(initialNote);
  const [completedAt, setCompletedAt] = useState(initialCompletedAt);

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
      note,
      completedAt,
    });
  }, [
    gameId,
    note,
    completedAt,
    gameState.inCollection,
    gameState.status,
    gameState.rating,
    gameState.platinum,
  ]);

  const addedInCollection = isReleased && gameState.inCollection;

  const handleUpdateGame = async (action: TGamePayload) => {
    const prev = gameState;
    const prevCompletedAt = completedAt;
    const actionId = ++lastActionId.current;
    const isLatest = () => actionId === lastActionId.current;

    // локальный оптимистичный апдейт
    dispatch(action);

    // День прохождения: сегодняшний при переходе в «Пройдена», пусто при выходе из неё
    const nextStatus = action.payload?.status;
    const today = todayIso();
    if (action.action === "update" && nextStatus && nextStatus !== prev.status) {
      setCompletedAt(nextStatus === "completed" ? today : "");
    }

    try {
      if (action.action === "add" && !prev.inCollection) {
        const added = await addUserGame(String(gameId));
        if (isLatest()) dispatch({ action: "update", payload: added });
      }

      if (action.action === "delete" && prev.inCollection) {
        await deleteUserGame(String(gameId));
        // Заметка и дата удалились вместе с игрой
        setNote("");
        setCompletedAt("");
      }

      if (action.action === "update") {
        const updated = await updateUserGame(
          String(gameId),
          action.payload?.rating ?? prev.rating,
          action.payload?.status ?? prev.status,
          action.payload?.platinum ?? prev.platinum,
          today
        );
        if (isLatest()) {
          const { completedAt: savedCompletedAt, ...gamePart } = updated;
          dispatch({ action: "update", payload: gamePart });
          setCompletedAt(savedCompletedAt);
        }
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
      setCompletedAt(prevCompletedAt);
    }
  };

  const handleSaveCompletedAt = async (date: string) => {
    const previous = completedAt;
    setCompletedAt(date);
    try {
      setCompletedAt(await updateUserGameCompletedAt(String(gameId), date));
    } catch (error) {
      setCompletedAt(previous);
      throw error;
    }
  };

  const handleSaveNote = async (text: string) => {
    setNote(await updateUserGameNote(String(gameId), text));
  };

  const showRating = addedInCollection && isRatedStatus(gameState.status);
  const hasNote = gameState.inCollection && note.length > 0;
  const showCompletedAt = gameState.inCollection && gameState.status === "completed";

  return (
    <section className={cn(styles.game_controls, className)}>
      <div className={styles.game_controls_main}>
        <div className={styles.game_controls_left}>
          {showRating && (
            <GameRating
              rating={gameState.rating}
              action={handleUpdateGame}
              aside={
                showCompletedAt && (
                  <CompletionDate date={completedAt} onSave={handleSaveCompletedAt} />
                )
              }
            />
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
            {gameState.inCollection && !hasNote && (
              <GameNote note={note} gameName={gameName} onSave={handleSaveNote} />
            )}
          </div>
        </div>
        {hasNote && <GameNote note={note} gameName={gameName} onSave={handleSaveNote} />}
      </div>
    </section>
  );
};

export default GameControls;
