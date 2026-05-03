// FormField — reusable labelled text input.
//
// Bootstrap classes used:
//   form-label        → label styling
//   form-control      → input styling
//   is-invalid        → red border + shows .invalid-feedback
//   is-valid          → green border (when touched + no error)
//   invalid-feedback  → red error message (Bootstrap shows it when parent has .is-invalid)
//   valid-feedback    → green message (unused here, reserved)
//   form-text         → small muted hint text
//
// Accessibility:
//   aria-describedby  → wires input to its error/hint element
//   aria-required     → communicates required state to screen readers
//   aria-invalid      → communicates invalid state to screen readers

import type { InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  // Shows a red asterisk next to the label. Does NOT enforce browser validation —
  // we rely on the form's own validate() so we can show messages consistently.
  required?: boolean;
  // Error only renders when touched=true. This prevents "this field is required"
  // showing before the user has interacted with the field at all.
  // Set to true after the field is blurred, or when the form has been submitted.
  touched?: boolean;
}

export function FormField({
  label,
  id,
  error,
  hint,
  required,
  touched,
  ...inputProps
}: FormFieldProps) {
  const showError = Boolean(error && touched);
  const showValid = Boolean(!error && touched);
  const hintId   = hint  ? `${id}-hint`  : undefined;
  const errorId  = error ? `${id}-error` : undefined;

  // aria-describedby points to whichever helper text is visible
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold mb-1">
        {label}
        {required && (
          <span className="text-danger ms-1" aria-hidden="true">*</span>
        )}
      </label>

      <input
        id={id}
        className={[
          'form-control',
          showError ? 'is-invalid' : '',
          showValid ? 'is-valid'   : '',
        ].join(' ').trim()}
        aria-required={required}
        aria-invalid={showError}
        aria-describedby={describedBy}
        {...inputProps}
      />

      {/* Hint — shown only when no error is visible */}
      {hint && !showError && (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}

      {/* Error — Bootstrap only renders .invalid-feedback when a sibling has .is-invalid */}
      {error && (
        <div id={errorId} className="invalid-feedback" role="alert">
          <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  );
}
