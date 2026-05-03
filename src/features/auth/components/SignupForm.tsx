// SignupForm — pure UI component.
//
// Owns:
//   - Field rendering
//   - Client-side validation state (via useSignupForm)
//   - Loading + submission error display
//
// Does NOT own:
//   - API calls
//   - Navigation
//   - Auth token management
//
// Props contract:
//   onSubmit(values)    → async, throws ApiError on failure
//   isLoading           → controlled by parent's API state machine
//   serverError         → generic error message from the API response
//   serverFieldError    → { field, message } when the API identifies a
//                         specific input as invalid (e.g. email taken)
//                         → merges with client errors so the field highlights

import { Link } from 'react-router-dom';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { AlertBanner } from '@/components/common/AlertBanner';
import { useSignupForm, type SignupFormValues } from '@/hooks/useSignupForm';
import type { FieldError } from '@/hooks/useSignupApi';
import { ROUTES } from '@/router/routes';

interface SignupFormProps {
  onSubmit:         (values: SignupFormValues) => Promise<void>;
  isLoading?:       boolean;
  serverError?:     string;
  serverFieldError?: FieldError | null;
}

export function SignupForm({
  onSubmit,
  isLoading       = false,
  serverError     = '',
  serverFieldError = null,
}: SignupFormProps) {
  const { fieldProps, validate } = useSignupForm();

  // Merge client-side field props with any server-side field error.
  // Server field error takes over the `error` message and forces `touched`
  // so it renders immediately (the user already submitted).
  function mergedFieldProps(field: keyof SignupFormValues) {
    const base = fieldProps(field);
    if (serverFieldError?.field === field) {
      return {
        ...base,
        error:   serverFieldError.message,
        touched: true,
      };
    }
    return base;
  }

  // Collect all current values for the submit call
  const fullNameProps       = fieldProps('fullName');
  const emailProps          = fieldProps('email');
  const phoneProps          = fieldProps('phone');
  const passwordProps       = fieldProps('password');
  const confirmPasswordProps = fieldProps('confirmPassword');

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const values: SignupFormValues = {
      fullName:        String(fullNameProps.value),
      email:           String(emailProps.value),
      phone:           String(phoneProps.value),
      password:        String(passwordProps.value),
      confirmPassword: String(confirmPasswordProps.value),
    };

    await onSubmit(values);
  }

  const disabled = isLoading;

  return (
    <form onSubmit={handleFormSubmit} noValidate aria-label="Create account form">

      {/* Generic server error (no specific field context) */}
      {serverError && (
        <AlertBanner message={serverError} variant="danger" />
      )}

      {/* ── Full Name ───────────────────────────────────────── */}
      <FormField
        label="Full Name"
        id="fullName"
        type="text"
        placeholder="Arjun Mehta"
        autoComplete="name"
        required
        disabled={disabled}
        {...mergedFieldProps('fullName')}
      />

      {/* ── Email ──────────────────────────────────────────── */}
      <FormField
        label="Email Address"
        id="email"
        type="email"
        placeholder="arjun@example.com"
        autoComplete="email"
        inputMode="email"
        required
        disabled={disabled}
        {...mergedFieldProps('email')}
      />

      {/* ── Phone ──────────────────────────────────────────── */}
      <FormField
        label="Mobile Number"
        id="phone"
        type="tel"
        placeholder="9876543210"
        autoComplete="tel"
        inputMode="tel"
        hint="10-digit Indian mobile number"
        required
        disabled={disabled}
        {...mergedFieldProps('phone')}
      />

      {/* ── Password ───────────────────────────────────────── */}
      <PasswordInput
        label="Password"
        id="password"
        placeholder="Min 8 chars, A-Z, 0-9, symbol"
        autoComplete="new-password"
        showStrength
        required
        disabled={disabled}
        {...mergedFieldProps('password')}
      />

      {/* ── Confirm Password ───────────────────────────────── */}
      <PasswordInput
        label="Confirm Password"
        id="confirmPassword"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        required
        disabled={disabled}
        {...mergedFieldProps('confirmPassword')}
      />

      {/* ── Terms ──────────────────────────────────────────── */}
      <p className="text-muted small mb-3">
        By signing up, you agree to our{' '}
        <a href="#" className="text-primary fw-semibold">Terms of Service</a>
        {' '}and{' '}
        <a href="#" className="text-primary fw-semibold">Privacy Policy</a>.
      </p>

      {/* ── Submit button ──────────────────────────────────── */}
      <button
        type="submit"
        className="btn btn-primary w-100 fw-semibold py-2"
        disabled={disabled}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <span className="d-flex align-items-center justify-content-center gap-2">
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            />
            Creating Account…
          </span>
        ) : (
          <>
            <i className="bi bi-person-check me-2" aria-hidden="true" />
            Create Account
          </>
        )}
      </button>

      {/* ── Footer link ────────────────────────────────────── */}
      <p className="text-center text-muted small mt-3 mb-0">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="text-primary fw-semibold text-decoration-none">
          Login
        </Link>
      </p>

    </form>
  );
}
