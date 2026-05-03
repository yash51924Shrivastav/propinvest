import { mockDelay, mockError, MOCK_DELAY_FAST } from '@/api/client';
import { userStore } from '@/api/mockStore';
import type { SignupPayload, LoginPayload, OtpPayload, AuthUser, ApiResponse } from '@/types';

export const authService = {

  // ── signup ─────────────────────────────────────────────────
  // 409 + field:'email' → duplicate; UI highlights the email input
  async signup(payload: SignupPayload): Promise<ApiResponse<{ email: string }>> {
    const exists = userStore.find((u) => u.email === payload.email);
    if (exists) {
      return mockError('An account with this email already exists.', 409, 'email', MOCK_DELAY_FAST);
    }
    userStore.push({
      id:         `u${Date.now()}`,
      fullName:   payload.fullName,
      email:      payload.email,
      phone:      payload.phone,
      password:   payload.password,
      isVerified: false,
      otp:        '654321',
    });
    return mockDelay(
      { success: true, data: { email: payload.email }, message: 'Account created. Check your email for the verification code.' },
      MOCK_DELAY_FAST
    );
  },

  // ── verifyOtp ──────────────────────────────────────────────
  async verifyOtp(payload: OtpPayload): Promise<ApiResponse<{ verified: boolean }>> {
    const user = userStore.find((u) => u.email === payload.email);
    if (!user) return mockError('User not found.', 404, undefined, MOCK_DELAY_FAST);
    if (user.otp !== payload.otp) return mockError('Invalid or expired OTP.', 422, 'otp', MOCK_DELAY_FAST);
    user.isVerified = true;
    return mockDelay(
      { success: true, data: { verified: true }, message: 'Email verified. You can now log in.' },
      MOCK_DELAY_FAST
    );
  },

  // ── resendOtp ──────────────────────────────────────────────
  async resendOtp(email: string): Promise<ApiResponse<null>> {
    const user = userStore.find((u) => u.email === email);
    if (!user) return mockError('User not found.', 404, undefined, MOCK_DELAY_FAST);
    user.otp = '654321';
    return mockDelay({ success: true, data: null, message: 'Verification code resent.' }, MOCK_DELAY_FAST);
  },

  // ── login ──────────────────────────────────────────────────
  // 401 → wrong credentials  |  403 → unverified email
  async login(payload: LoginPayload): Promise<ApiResponse<{ user: AuthUser; token: string }>> {
    const user = userStore.find(
      (u) => u.email === payload.email && u.password === payload.password
    );
    if (!user) return mockError('Invalid email or password.', 401, undefined, MOCK_DELAY_FAST);
    if (!user.isVerified) {
      return mockError('Please verify your email before logging in.', 403, undefined, MOCK_DELAY_FAST);
    }
    const token    = btoa(`${user.id}:${Date.now()}`);
    const authUser: AuthUser = { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, isVerified: user.isVerified };
    return mockDelay({ success: true, data: { user: authUser, token }, message: 'Login successful.' }, MOCK_DELAY_FAST);
  },

  // ── forgotPassword ─────────────────────────────────────────
  // Always returns success — never reveal whether an email is registered
  // (prevents account enumeration attacks).
  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    // In production: generate a reset token, store it, and email a link.
    // The response is deliberately vague regardless of whether the user exists.
    void email;
    return mockDelay(
      { success: true, data: null, message: 'If this email is registered, you will receive a reset link shortly.' },
      MOCK_DELAY_FAST
    );
  },
};
