'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { TGamesFilter } from '../model/types';
import { convertFilterToUrl, convertUrlToFilter } from '../actions/convertParams';
import { DEFAULT_FILTER_STATE } from '../model/constants';
import { useState } from 'react';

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

  const apply = () => {
    const params = convertFilterToUrl(filterState);
    router.push(`${pathname}?${params}`);
  };

  const reset = () => {
    const params = convertFilterToUrl(DEFAULT_FILTER_STATE);
    router.push(`${pathname}?${params}`);
  };

  return { apply, reset, state: filterState, setState: setFilterState };
}
