import { useSyncExternalStore } from "react";

// Подписка на медиа-запрос. На сервере и при гидрации возвращает false (десктоп),
// после гидрации — настоящее значение
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

// Телефон или узкое окно: меню и фильтры показываем шторкой снизу. Граница та же, что $bp-mobile в стилях
export const MOBILE_QUERY = "(max-width: 767px)";

export const useIsMobile = () => useMediaQuery(MOBILE_QUERY);
