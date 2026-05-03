import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService, ApiError } from '@/api';
import { useAuth } from '@/context/AuthContext';
import type { UpdateProfilePayload } from '@/types';

export function useProfile() {
  const { user, login, token } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: UpdateProfilePayload) => {
      if (!user) return Promise.reject(new ApiError('Not authenticated.', 401));
      return profileService.updateProfile(user.id, payload);
    },
    onSuccess: (res) => {
      // Keep AuthContext and React Query cache in sync after a profile update.
      if (token) login(res.data, token);
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });

  return {
    update:       mutation.mutateAsync,
    isLoading:    mutation.isPending,
    isSuccess:    mutation.isSuccess,
    isError:      mutation.isError,
    errorMessage: mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? 'Failed to update profile.'
        : '',
    reset:        mutation.reset,
  };
}
