// useLoginForm — client-side field state and validation for the login form.
//
// Same pattern as useSignupForm:
//   - `fields`      reactive values for each input
//   - `touched`     per-field map set on blur (or all at once on submit)
//   - `errors`      computed validation messages
//   - `fieldProps`  spreads onto FormField / PasswordInput to wire everything up
//   - `validateAll` marks all fields touched and returns whether the form is valid
//
// NOTE: Login only checks that password is non-empty — it does NOT enforce the
// strong-password rules (those are signup-only). A returning user may have an
// older password that doesn't satisfy the current policy.

import { useState, useCallback } from 'react';
import { validators } from '@/utils/validators';

// ── Types ─────────────────────────────────────────────────────

type Fields  = { email: string; password: string };
type Touched = { email: boolean; password: boolean };
type Errors  = { email?: string; password?: string };

// ── Validation ────────────────────────────────────────────────

function validate(fields: Fields): Errors {
  const errors: Errors = {};

  const emailResult = validators.email(fields.email);
  if (emailResult !== true) errors.email = emailResult;

  if (!fields.password.trim()) errors.password = 'Password is required.';

  return errors;
}

// ── Hook ──────────────────────────────────────────────────────

export function useLoginForm() {
  const [fields, setFields] = useState<Fields>({ email: '', password: '' });
  const [touched, setTouched] = useState<Touched>({ email: false, password: false });

  const errors = validate(fields);

  // Update a single field value
  const setField = useCallback(
    <K extends keyof Fields>(key: K, value: Fields[K]) => {
      setFields((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Mark a single field as touched (triggered on blur)
  const touchField = useCallback(
    <K extends keyof Fields>(key: K) => {
      setTouched((prev) => ({ ...prev, [key]: true }));
    },
    []
  );

  // Mark all fields as touched (called on form submit attempt)
  // Returns true only when there are no validation errors.
  const validateAll = useCallback((): boolean => {
    setTouched({ email: true, password: true });
    return Object.keys(validate(fields)).length === 0;
  }, [fields]);

  // ── fieldProps helpers ─────────────────────────────────────
  // Spread directly onto FormField / PasswordInput to wire up
  // value, onChange, onBlur, error, and touched in one shot.

  const emailProps = {
    value:   fields.email,
    error:   errors.email,
    touched: touched.email,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setField('email', e.target.value),
    onBlur:  () => touchField('email'),
  };

  const passwordProps = {
    value:   fields.password,
    error:   errors.password,
    touched: touched.password,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setField('password', e.target.value),
    onBlur:  () => touchField('password'),
  };

  return {
    fields,
    errors,
    touched,
    emailProps,
    passwordProps,
    validateAll,
    isValid: Object.keys(errors).length === 0,
  };
}
