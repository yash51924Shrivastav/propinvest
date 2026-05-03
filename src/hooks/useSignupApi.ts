// useSignupApi — async state machine for the signup API call.
//
// States:
//   idle     → initial, nothing has happened
//   loading  → request in flight
//   success  → API returned 2xx, email address captured
//   error    → API rejected with ApiError
//
// State transitions:
//   idle ──[submit()]──► loading ──[resolve]──► success
//                                └──[reject]──► error
//   error ──[reset()]──► idle
//   success ──[reset()]──► idle  (rarely needed; page usually navigates away)
//
// WHY a dedicated hook instead of inline async in the page:
//   - The status enum is observable — the page can render different UI
//     for each state (button disabled, success banner, error banner)
//   - fieldError lets the form component highlight a specific input
//     rather than just showing a generic banner
//   - The hook is independently testable

import { useState } from 'react';
import { authService, ApiError } from '@/api';
import type { SignupPayload } from '@/types';

// ── Types ──────────────────────────────────────────────────

export type SignupApiStatus = 'idle' | 'loading' | 'success' | 'error';

export interface FieldError {
  field: string;
  message: string;
}

// ── Hook ───────────────────────────────────────────────────

export function useSignupApi() {
  const [status,       setStatus]       = useState<SignupApiStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldError,   setFieldError]   = useState<FieldError | null>(null);
  const [successEmail, setSuccessEmail] = useState('');

  async function submit(payload: SignupPayload): Promise<void> {
    setStatus('loading');
    setErrorMessage('');
    setFieldError(null);

    try {
      await authService.signup(payload);
      setSuccessEmail(payload.email);
      setStatus('success');
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.field) {
          // Field-level error: the server identified a specific input as invalid.
          // Example: email already taken → highlight the email field.
          setFieldError({ field: err.field, message: err.message });
        } else {
          // Generic error: no field context from the server.
          setErrorMessage(err.message);
        }
      } else {
        // Unexpected error (network failure, JSON parse error, etc.)
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
      setStatus('error');
    }
  }

  function reset() {
    setStatus('idle');
    setErrorMessage('');
    setFieldError(null);
    setSuccessEmail('');
  }

  return {
    submit,
    reset,
    status,
    errorMessage,
    fieldError,
    successEmail,
    isIdle:    status === 'idle',
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isError:   status === 'error',
  };
}
