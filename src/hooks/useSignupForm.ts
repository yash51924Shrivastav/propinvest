// useSignupForm — form state and validation for the Signup flow.
//
// Responsibilities:
//   ✓ Hold form values
//   ✓ Track which fields have been touched (blurred)
//   ✓ Validate each field individually (on blur) and all fields (on submit)
//   ✓ Expose typed helpers that <SignupForm /> can spread onto inputs
//
// Explicitly NOT responsible for:
//   ✗ API calls
//   ✗ Navigation
//   ✗ Toast notifications
//
// This separation means the form component is a pure UI widget.
// The page component owns all side effects.

import { useState, type ChangeEvent } from 'react';
import { validators } from '@/utils/validators';

// ── Types ─────────────────────────────────────────────────────

export interface SignupFormValues {
  fullName:        string;
  email:           string;
  phone:           string;
  password:        string;
  confirmPassword: string;
}

type FormField = keyof SignupFormValues;
type FormErrors  = Partial<Record<FormField, string>>;
type TouchedMap  = Partial<Record<FormField, boolean>>;

const INITIAL_VALUES: SignupFormValues = {
  fullName:        '',
  email:           '',
  phone:           '',
  password:        '',
  confirmPassword: '',
};

// ── Validation rules ─────────────────────────────────────────
// Returns an error string or undefined (no error).
// Kept separate from the hook so they can be tested in isolation.

function validateField(field: FormField, values: SignupFormValues): string | undefined {
  switch (field) {
    case 'fullName': {
      const r = validators.required(values.fullName);
      return r === true ? undefined : r;
    }
    case 'email': {
      const r = validators.email(values.email);
      return r === true ? undefined : r;
    }
    case 'phone': {
      const r = validators.phone(values.phone);
      return r === true ? undefined : r;
    }
    case 'password': {
      const r = validators.password(values.password);
      return r === true ? undefined : r;
    }
    case 'confirmPassword': {
      if (!values.confirmPassword) return 'Please confirm your password.';
      if (values.confirmPassword !== values.password) return 'Passwords do not match.';
      return undefined;
    }
  }
}

function validateAll(values: SignupFormValues): FormErrors {
  const fields: FormField[] = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];
  return Object.fromEntries(
    fields
      .map((f) => [f, validateField(f, values)])
      .filter(([, err]) => err !== undefined)
  ) as FormErrors;
}

// ── Hook ─────────────────────────────────────────────────────

export function useSignupForm() {
  const [values,  setValues]  = useState<SignupFormValues>(INITIAL_VALUES);
  const [errors,  setErrors]  = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedMap>({});

  // Derived: a field shows its error only when it has been touched
  function isFieldTouched(field: FormField): boolean {
    return Boolean(touched[field]);
  }

  // Called by onChange on each input
  function handleChange(field: FormField) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      const next = { ...values, [field]: e.target.value };
      setValues(next);

      // Re-validate the changed field immediately so the error clears
      // as the user types (but only if already touched)
      if (touched[field]) {
        const err = validateField(field, next);
        setErrors((prev) => ({ ...prev, [field]: err }));

        // If password changed and confirmPassword is also touched, re-validate it
        if (field === 'password' && touched.confirmPassword) {
          const confErr = validateField('confirmPassword', next);
          setErrors((prev) => ({ ...prev, confirmPassword: confErr }));
        }
      }
    };
  }

  // Called by onBlur on each input — marks the field as touched
  function handleBlur(field: FormField) {
    return () => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const err = validateField(field, values);
      setErrors((prev) => ({ ...prev, [field]: err }));
    };
  }

  // Returns all props needed to wire a FormField
  function fieldProps(field: FormField) {
    return {
      value:   values[field],
      error:   errors[field],
      touched: isFieldTouched(field),
      onChange: handleChange(field),
      onBlur:   handleBlur(field),
    };
  }

  // Validates all fields, marks all as touched, returns true if clean
  function validateAll_(): boolean {
    const allTouched = Object.fromEntries(
      (Object.keys(INITIAL_VALUES) as FormField[]).map((f) => [f, true])
    ) as TouchedMap;
    setTouched(allTouched);

    const errs = validateAll(values);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function reset() {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
  }

  const isDirty   = JSON.stringify(values) !== JSON.stringify(INITIAL_VALUES);
  const hasErrors = Object.values(errors).some(Boolean);

  return {
    values,
    errors,
    touched,
    fieldProps,
    validate: validateAll_,
    reset,
    isDirty,
    hasErrors,
  };
}
