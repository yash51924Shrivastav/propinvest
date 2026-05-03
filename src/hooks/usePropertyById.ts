import { useQuery } from '@tanstack/react-query';
import { propertyService } from '@/api';

export const propertyDetailKey = (id: string) => ['properties', 'detail', id] as const;

export function usePropertyById(id: string) {
  const query = useQuery({
    queryKey: propertyDetailKey(id),
    queryFn:  () => propertyService.getPropertyById(id),
    enabled:  !!id,
  });

  return {
    property:     query.data?.data ?? null,
    isLoading:    query.isLoading,
    isError:      query.isError,
    errorMessage: query.error
      ? (query.error as { message?: string }).message ?? 'Failed to load property.'
      : '',
  };
}
