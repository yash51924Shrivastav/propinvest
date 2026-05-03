import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kycService, ApiError } from '@/api';
import { useAuth } from '@/context/AuthContext';

const kycKey = (userId: string) => ['kyc', userId] as const;

export function useKyc() {
  const { user }    = useAuth();
  const queryClient = useQueryClient();
  const userId      = user?.id ?? '';

  const statusQuery = useQuery({
    queryKey: kycKey(userId),
    queryFn:  () => kycService.getStatus(userId),
    enabled:  !!userId,
  });

  const startMutation = useMutation({
    mutationFn: () => kycService.startVerification(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: kycKey(userId) });
    },
  });

  return {
    // Status
    kycRecord:              statusQuery.data?.data ?? null,
    isStatusLoading:        statusQuery.isLoading,
    // Start third-party verification
    startVerification:      startMutation.mutateAsync,
    isStarting:             startMutation.isPending,
    isStartSuccess:         startMutation.isSuccess,
    startError:             startMutation.error instanceof ApiError
      ? startMutation.error.message
      : startMutation.error ? 'Could not start verification. Please try again.' : '',
    resetStart:             startMutation.reset,
  };
}
