// SignupPage — wires SignupForm (pure UI) to the auth API.
//
// State machine:
//   idle    → form is ready for input
//   loading → API call in flight; form disabled, button shows spinner
//   success → account created; success banner shown for 2 seconds,
//             then navigate to /verify with email in location state
//   error   → API rejected; error shown in form (generic or field-specific)
//
// The form component (SignupForm) is kept API-free.
// This page is the only place that knows about authService and routing.

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { AlertBanner } from '@/components/common/AlertBanner';
import { SignupForm } from './components/SignupForm';
import { useSignupApi } from '@/hooks/useSignupApi';
import { ROUTES } from '@/router/routes';
import type { SignupFormValues } from '@/hooks/useSignupForm';

const SUCCESS_REDIRECT_DELAY_MS = 2000;

export default function SignupPage() {
  const navigate   = useNavigate();
  const signupApi  = useSignupApi();

  // After success: brief confirmation window, then navigate to OTP verification
  useEffect(() => {
    if (!signupApi.isSuccess) return;

    const timer = setTimeout(() => {
      navigate(ROUTES.VERIFY, {
        state: { email: signupApi.successEmail },
      });
    }, SUCCESS_REDIRECT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [signupApi.isSuccess, signupApi.successEmail, navigate]);

  async function handleSubmit(values: SignupFormValues): Promise<void> {
    await signupApi.submit({
      fullName: values.fullName,
      email:    values.email,
      phone:    values.phone,
      password: values.password,
    });
    // useSignupApi.submit() throws on failure → SignupForm shows the error
    // useSignupApi.submit() resolves on success → useEffect above handles navigation
  }

  return (
    <AuthLayout
      title="Create your investor account"
      subtitle="Join thousands of investors growing their wealth through real estate."
    >
      {/* ── Success state ──────────────────────────────────── */}
      {signupApi.isSuccess && (
        <AlertBanner
          variant="success"
          message={`Account created for ${signupApi.successEmail}. Sending your verification code…`}
        />
      )}

      {/* ── Form (hidden after success to prevent double-submit) ── */}
      {!signupApi.isSuccess && (
        <SignupForm
          onSubmit={handleSubmit}
          isLoading={signupApi.isLoading}
          serverError={signupApi.errorMessage}
          serverFieldError={signupApi.fieldError}
        />
      )}
    </AuthLayout>
  );
}
