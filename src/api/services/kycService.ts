import { mockDelay, mockError, MOCK_DELAY_FAST } from '@/api/client';
import type { KycRecord, KycSubmission, ApiResponse } from '@/types';

// In-memory KYC records keyed by userId.
// Pre-populate the demo user as "not_started".
const kycStore = new Map<string, KycRecord>([
  ['u1', { status: 'not_started' }],
]);

export const kycService = {

  // ── getStatus ──────────────────────────────────────────────
  async getStatus(userId: string): Promise<ApiResponse<KycRecord>> {
    const record = kycStore.get(userId) ?? { status: 'not_started' as const };
    return mockDelay({ success: true, data: record }, MOCK_DELAY_FAST);
  },

  // ── startVerification ──────────────────────────────────────
  // In production: redirects to / embeds a third-party provider widget
  // (e.g. Onfido, Digilocker, CKYC). The provider collects and validates
  // identity data — the platform never handles raw PAN/Aadhaar in its own form.
  // Mock: sets status to 'pending', simulating the provider's callback.
  async startVerification(userId: string): Promise<ApiResponse<KycRecord>> {
    const existing = kycStore.get(userId);

    if (existing?.status === 'approved') {
      return mockError('Your KYC is already approved.', 409, undefined, MOCK_DELAY_FAST);
    }

    const record: KycRecord = {
      status:      'pending',
      submittedAt: new Date().toISOString(),
    };
    kycStore.set(userId, record);

    return mockDelay(
      { success: true, data: record, message: 'KYC verification initiated. We\'ll notify you within 1–2 business days.' },
      MOCK_DELAY_FAST
    );
  },

  // ── submit ─────────────────────────────────────────────────
  // Kept for potential internal / admin usage. The public UI uses
  // startVerification() and delegates data collection to the provider.
  async submit(userId: string, details: KycSubmission): Promise<ApiResponse<KycRecord>> {
    const existing = kycStore.get(userId);

    if (existing?.status === 'approved') {
      return mockError('Your KYC is already approved.', 409, undefined, MOCK_DELAY_FAST);
    }

    const record: KycRecord = {
      status:      'pending',
      submittedAt: new Date().toISOString(),
      details,
    };
    kycStore.set(userId, record);

    return mockDelay(
      { success: true, data: record, message: 'KYC submitted successfully. Review typically takes 1–2 business days.' },
      MOCK_DELAY_FAST
    );
  },
};
