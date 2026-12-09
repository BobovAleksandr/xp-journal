import { useSyncExternalStore } from "react";
import type { TCompanySeries } from "@/entities/company/types";

// Выбранная роль компании (чипсы на странице) и её франшизы.
// Панель фильтра живёт в шапке, а чипсы и данные — на странице, поэтому общаются через стор.
export type TCompanyRole = "all" | "developer" | "publisher";

type TCompanyFilterState = {
  role: TCompanyRole;
  series: TCompanySeries[];
};

const INITIAL_STATE: TCompanyFilterState = { role: "all", series: [] };

let state = INITIAL_STATE;
const listeners = new Set<() => void>();

const update = (next: TCompanyFilterState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const setCompanyRole = (role: TCompanyRole) => update({ ...state, role });

export const setCompanySeries = (series: TCompanySeries[]) =>
  update({ ...state, series });

export const resetCompanyFilter = () => update(INITIAL_STATE);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useCompanyFilter = () =>
  useSyncExternalStore(subscribe, () => state, () => INITIAL_STATE);
