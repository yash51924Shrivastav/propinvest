// ================================================================
// Mock HTTP Client
// ================================================================
//
// This file is the ONLY thing that changes when switching from mock
// to a real backend. The service files (authService, propertyService)
// are already typed against ApiError and ApiResponse — they stay the same.
//
// Production swap checklist:
//   1. Replace mockDelay() with:  fetch(url, { headers: authHeaders() })
//   2. Replace mockError()  with: the error mapping from your HTTP client
//   3. Add a baseURL constant driven by import.meta.env.VITE_API_URL
//   4. Add an Authorization header interceptor using the token from AuthContext
//   5. Map 4xx/5xx HTTP responses to `new ApiError(body.message, status, body.field)`
//
// Everything above AuthContext in the import tree can stay identical.
// ================================================================

import { ApiError } from './ApiError';

// ── Delay configuration ──────────────────────────────────────
//
// MOCK_DELAY_BASE   — typical response time for most endpoints (ms)
// MOCK_DELAY_FAST   — quick responses (OTP verify, resend, auth checks)
// MOCK_DELAY_SLOW   — heavier responses (paginated lists, image-heavy data)
//
// Each service function can opt into a preset via the optional `delayMs`
// argument on mockDelay / mockError. When omitted, MOCK_DELAY_BASE is used.

export const MOCK_DELAY_BASE = 800;
export const MOCK_DELAY_FAST = 350;
export const MOCK_DELAY_SLOW = 1400;

// ── Core helpers ─────────────────────────────────────────────

/**
 * Resolves with `data` after a simulated network delay.
 *
 * @param data     The response payload to resolve with.
 * @param delayMs  Optional override. Defaults to MOCK_DELAY_BASE.
 *                 Use MOCK_DELAY_FAST for lightweight ops (OTP, resend).
 *                 Use MOCK_DELAY_SLOW for paginated list fetches.
 */
export function mockDelay<T>(data: T, delayMs: number = MOCK_DELAY_BASE): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delayMs));
}

/**
 * Rejects with an `ApiError` after a simulated network delay.
 * The delay is intentional — it keeps loading states working correctly in
 * the UI even for error paths (e.g. wrong password still shows a spinner
 * for a realistic duration before showing the error banner).
 *
 * @param message    Human-readable error text shown to the user.
 * @param statusCode HTTP status code analogue (401, 403, 404, 409, 422…).
 * @param field      Optional form field name. When set, the UI highlights
 *                   that specific input (e.g. 'email' for duplicate signups).
 * @param delayMs    Optional override. Defaults to MOCK_DELAY_BASE.
 */
export function mockError(
  message:    string,
  statusCode: number  = 400,
  field?:     string,
  delayMs:    number  = MOCK_DELAY_BASE
): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new ApiError(message, statusCode, field)), delayMs)
  );
}
