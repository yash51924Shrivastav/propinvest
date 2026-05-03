// WHY React Query here (not Context or useState):
//
// The property list is *server state* — it's async, can go stale, should be
// cached so navigating away and back doesn't flash a spinner, and may need
// background refresh. React Query handles all of this for free.
//
// Context would require manually managing: loading flag, error state,
// cancellation tokens, cache invalidation, and deduplication. That is exactly
// what React Query already solves.

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { propertyService } from '@/api';
import { useFilters } from '@/hooks/useFilters';
import type { PropertyFilters } from '@/types';

// Query key factory — co-locating key shape with the hook keeps it easy to
// invalidate from anywhere: queryClient.invalidateQueries({ queryKey: propertyKeys.list() })
export const propertyKeys = {
  all:  () => ['properties'] as const,
  list: (filters: PropertyFilters, page: number) =>
    [...propertyKeys.all(), 'list', filters, page] as const,
};

export function useProperties() {
  const [searchParams] = useSearchParams();
  const { filters } = useFilters();
  const page = Number(searchParams.get('page') ?? 1);

  const query = useQuery({
    queryKey: propertyKeys.list(filters, page),
    queryFn: () => propertyService.getProperties(filters, page),
    // placeholderData: keepPreviousData keeps the stale list visible while
    // the new page/filter result loads — avoids layout flash on filter change.
    placeholderData: (prev) => prev,
  });

  const total      = query.data?.total      ?? 0;
  const totalPages = query.data?.totalPages ?? 1;

  return {
    properties: query.data?.data ?? [],
    total,
    totalPages,
    isLoading:        query.isLoading,
    isFetching:       query.isFetching,  // true on background refetch / filter change
    isError:          query.isError,
    errorMessage:     query.error ? (query.error as { message?: string }).message ?? 'Failed to load properties.' : '',
    page,
  };
}
