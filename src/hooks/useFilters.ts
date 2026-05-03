import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { PropertyFilters } from '@/types';

const DEFAULTS: PropertyFilters = {
  search: '',
  type: '',
  status: '',
  minReturn: '',
  maxInvestment: '',
  city: '',
};

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: PropertyFilters = {
    search: searchParams.get('search') ?? DEFAULTS.search,
    type: (searchParams.get('type') as PropertyFilters['type']) ?? DEFAULTS.type,
    status: (searchParams.get('status') as PropertyFilters['status']) ?? DEFAULTS.status,
    minReturn: searchParams.get('minReturn') ? Number(searchParams.get('minReturn')) : DEFAULTS.minReturn,
    maxInvestment: searchParams.get('maxInvestment') ? Number(searchParams.get('maxInvestment')) : DEFAULTS.maxInvestment,
    city: searchParams.get('city') ?? DEFAULTS.city,
  };

  // useCallback makes setFilter reference-stable across renders.
  // FilterPanel's debounce useEffect lists setFilter as a dependency;
  // without stability the effect would re-fire on every render.
  const setFilter = useCallback(
    <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => {
      const next = new URLSearchParams(searchParams);
      if (value === '' || value === undefined || value === null) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
      next.delete('page');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = useCallback(
    () => setSearchParams({}, { replace: true }),
    [setSearchParams]
  );

  const hasActiveFilters = Object.entries(filters).some(
    ([, v]) => v !== '' && v !== undefined && v !== null
  );

  return { filters, setFilter, resetFilters, hasActiveFilters };
}
