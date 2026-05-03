// LoginForm — pure UI component.
//
// Responsibilities:
//   - Renders email + password inputs via reusable FormField / PasswordInput
//   - Manages field state and client-side validation via useLoginForm
//   - Calls props.onSubmit with credentials when client validation passes
//   - Shows server-side error message via AlertBanner
//   - Shows "Resend verification" nudge when props.isUnverified is true
//
// NOT responsible for:
//   - API calls         → useLoginApi (owned by LoginPage)
//   - Navigation        → LoginPage
//   - AuthContext       → LoginPage

import { Link } from 'react-router-dom';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { AlertBanner } from '@/components/common/AlertBanner';
import { useLoginForm } from '@/hooks/useLoginForm';
import { ROUTES } from '@/router/routes';
import type { LoginPayload } from '@/types';

// ── Props ─────────────────────────────────────────────────────

interface LoginFormProps {
  onSubmit:      (payload: LoginPayload) => void;
  isLoading:     boolean;
  serverError:   string;
  onDismissError: () => void;
  // True when server returned 403 (email not yet verified).
  // Shows a nudge to resend the verification email.
  isUnverified?: boolean;
}

// ── Component ─────────────────────────────────────────────────

export function LoginForm({
  onSubmit,
  isLoading,
  serverError,
  onDismissError,
  isUnverified = false,
}: LoginFormProps) {
  const form = useLoginForm();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // validateAll marks every field as touched so all errors become visible,
    // then returns false if anything is invalid — bail out before calling API.
    if (!form.validateAll()) return;
    onSubmit({ email: form.fields.email, password: form.fields.password });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Login form">

      {/* Server error banner */}
      <AlertBanner
        message={serverError}
        variant="danger"
        onDismiss={onDismissError}
      />

      {/* Unverified-email nudge — only shown after a 403 response */}
      {isUnverified && (
        <div className="alert alert-warning small py-2 mb-3" role="alert">
          <i className="bi bi-envelope-exclamation me-1" aria-hidden="true" />
          Your email isn't verified yet.{' '}
          <Link to={ROUTES.VERIFY} className="alert-link fw-semibold">
            Resend verification code
          </Link>
        </div>
      )}

      {/* Demo credentials hint */}
      <div className="alert alert-info small py-2 mb-3" role="note">
        <i className="bi bi-info-circle me-1" aria-hidden="true" />
        Demo: <strong>arjun@example.com</strong> /{' '}
        <strong>Password@1</strong>
      </div>

      {/* Email */}
      <FormField
        label="Email Address"
        id="login-email"
        type="email"
        placeholder="arjun@example.com"
        required
        autoComplete="email"
        disabled={isLoading}
        {...form.emailProps}
      />

      {/* Password */}
      <PasswordInput
        label="Password"
        id="login-password"
        required
        autoComplete="current-password"
        disabled={isLoading}
        {...form.passwordProps}
      />

      <div className="text-end mt-n2 mb-3">
        <Link to={ROUTES.FORGOT_PASSWORD} className="text-primary small">
          Forgot password?
        </Link>
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="btn btn-primary w-100 fw-semibold"
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
            Logging in…
          </>
        ) : (
          'Login'
        )}
      </button>

      <p className="text-center text-muted small mt-3 mb-0">
        Don't have an account?{' '}
        <Link to={ROUTES.SIGNUP} className="text-primary fw-semibold">
          Sign up free
        </Link>
      </p>
    </form>
  );
}
