'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { TGamesFilter } from '../model/types';
import { convertFilterToUrl, convertUrlToFilter } from '../actions/convertParams';
import { INITIAL_FILTER_STATE } from '../model/constants';
import { useState, useTransition } from 'react';

export default function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.toString();
  const getFilterFromUrl = () =>
    convertUrlToFilter(Object.fromEntries(searchParams.entries()));

  const [filterState, setFilterState] = useState<TGamesFilter>(getFilterFromUrl);
  const [syncedSearch, setSyncedSearch] = useState(search);

  // Синхронизируем состояние фильтра с URL прямо во время рендера (без useEffect)
  if (syncedSearch !== search) {
    setSyncedSearch(search);
    setFilterState(getFilterFromUrl());
  }

  // isPending — пока идёт переход (данные новой страницы ещё не получены)
  const [isPending, startTransition] = useTransition();

  const apply = () => {
    const params = convertFilterToUrl(filterState);
    startTransition(() => router.push(`${pathname}?${params}`));
  };

  // Очистить: убрать все ограничения и сразу применить
  const clear = () => {
    startTransition(() =>
      router.push(`${pathname}?${convertFilterToUrl(INITIAL_FILTER_STATE)}`)
    );
  };

  // Отмена: вернуть несохранённые правки к тому, что в URL
  const discard = () => setFilterState(getFilterFromUrl());

  // Применённый (из URL) фильтр отличается от пустого
  const appliedFilter = getFilterFromUrl();
  const isActive = Object.entries(appliedFilter).some(([key, value]) =>
    Array.isArray(value) ? value.length > 0 : value !== INITIAL_FILTER_STATE[key as keyof TGamesFilter]
  );

  return { isActive, apply, clear, discard, isPending, state: filterState, setState: setFilterState };
}
