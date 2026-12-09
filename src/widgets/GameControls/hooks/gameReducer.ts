import { isRatedStatus, TUserGameStatusKey } from "@/entities/game/model/constants";
import { TGameState } from "../GameControls";

export type TAction = "update" | "add" | "delete" | "reset";

export type TGamePayload = {
  action: TAction;
  payload?: {
    status?: TUserGameStatusKey;
    rating?: number;
    platinum?: boolean;
    inCollection?: boolean;
  };
};

export default function gameReducer(state: TGameState, action: TGamePayload): TGameState {

  switch (action.action) {
    case "add":
      return { ...state, inCollection: true };

    case "delete":
      return { ...state, inCollection: false };

    case "update": {
      const status = action.payload?.status ?? state.status;
      return {
        ...state,
        status,
        // Оценка нужна только игре, в которую играли; у «Хочу пройти» и «Не пройдена» её нет
        rating: isRatedStatus(status) ? (action.payload?.rating ?? state.rating) : 0,
        // Платина бывает только у пройденной игры
        platinum: status === "completed" && (action.payload?.platinum ?? state.platinum),
      };
    }

    case "reset":
      return {
        ...state,
        inCollection: action.payload?.inCollection ?? state.inCollection,
        status: action.payload?.status ?? state.status,
        rating: action.payload?.rating ?? state.rating,
        platinum: action.payload?.platinum ?? state.platinum,
      };

    default:
      return state;
  }
}