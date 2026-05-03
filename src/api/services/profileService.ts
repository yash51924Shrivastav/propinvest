import { mockDelay, mockError, MOCK_DELAY_FAST } from '@/api/client';
import { userStore } from '@/api/mockStore';
import type { AuthUser, UpdateProfilePayload, ApiResponse } from '@/types';

export const profileService = {

  // ── getProfile ─────────────────────────────────────────────
  async getProfile(userId: string): Promise<ApiResponse<AuthUser>> {
    const user = userStore.find((u) => u.id === userId);
    if (!user) return mockError('User not found.', 404, undefined, MOCK_DELAY_FAST);
    const authUser: AuthUser = { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, isVerified: user.isVerified };
    return mockDelay({ success: true, data: authUser }, MOCK_DELAY_FAST);
  },

  // ── updateProfile ──────────────────────────────────────────
  async updateProfile(userId: string, payload: UpdateProfilePayload): Promise<ApiResponse<AuthUser>> {
    const user = userStore.find((u) => u.id === userId);
    if (!user) return mockError('User not found.', 404, undefined, MOCK_DELAY_FAST);

    user.fullName = payload.fullName.trim();
    user.phone    = payload.phone.trim();

    const authUser: AuthUser = { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, isVerified: user.isVerified };
    return mockDelay({ success: true, data: authUser, message: 'Profile updated successfully.' }, MOCK_DELAY_FAST);
  },
};
