// useLoginApi — async state machine for the login request.
//
// Same pattern as useSignupApi:
//   idle → loading → success | error
//
// Extra state exposed for login:
//   isUnverified  true when the server returns 403 (email not yet verified)
//                 UI uses this to show a "Resend verification email" nudge.
//
// The hook does NOT touch AuthContext or navigate — those are the page's job.

import { useState, useCallback } from 'react';
import { authService, ApiError } from '@/api';
import type { AuthUser, LoginPayload } from '@/types';

// ── Types ─────────────────────────────────────────────────────

type LoginStatus = 'idle' | 'loading' | 'success' | 'error';

interface LoginResult {
  user:  AuthUser;
  token: string;
}

interface UseLoginApiReturn {
  status:        LoginStatus;
  isLoading:     boolean;
  isSuccess:     boolean;
  isError:       boolean;
  errorMessage:  string;
  // true when the server returned 403 — email not yet verified
  isUnverified:  boolean;
  data:          LoginResult | null;
  submit:        (payload: LoginPayload) => Promise<void>;
  reset:         () => void;
}

// ── Hook ──────────────────────────────────────────────────────

export function useLoginApi(): UseLoginApiReturn {
  const [status, setStatus] = useState<LoginStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isUnverified, setIsUnverified] = useState(false);
  const [data, setData] = useState<LoginResult | null>(null);

  const reset = useCallback(() => {
    setStatus('idle');
    setErrorMessage('');
    setIsUnverified(false);
    setData(null);
  }, []);

  const submit = useCallback(async (payload: LoginPayload) => {
    setStatus('loading');
    setErrorMessage('');
    setIsUnverified(false);

    try {
      const res = await authService.login(payload);
      setData(res.data);
      setStatus('success');
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        // 403 = correct credentials but email unverified — surface a dedicated nudge
        if (err.isForbidden) setIsUnverified(true);
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
      setStatus('error');
    }
  }, []);

  return {
    status,
    isLoading:    status === 'loading',
    isSuccess:    status === 'success',
    isError:      status === 'error',
    errorMessage,
    isUnverified,
    data,
    submit,
    reset,
  };
}
