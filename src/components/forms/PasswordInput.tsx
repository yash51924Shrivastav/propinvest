// PasswordInput — reusable password field with show/hide toggle and
// optional inline strength meter.
//
// Bootstrap bug this fixes:
//   Inside .input-group, Bootstrap only applies .invalid-feedback when it
//   immediately follows the .is-invalid element. Because a <button> sits
//   between the input and the error div, Bootstrap's CSS selector
//   (.is-invalid ~ .invalid-feedback) does NOT fire.
//   Fix: move the error message OUTSIDE the .input-group wrapper so it
//   always follows the group, and style it manually with Bootstrap classes.
//
// Bootstrap classes used:
//   input-group          → button fused to the right of the input
//   input-group-text     → icon/button wrapper inside group
//   form-control         → input base styles
//   is-invalid           → red border on the input
//   btn btn-outline-secondary → the eye-toggle button style
//   text-danger small    → error text (outside input-group)
//   form-text            → hint text
//
// Strength meter uses Bootstrap's progress + colour variants (danger /
// warning / success) — no custom CSS required.

import { useState, type InputHTMLAttributes } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  id: string;
  error?: string;
  touched?: boolean;
  required?: boolean;
  // Shows a live strength bar below the input while the user types
  showStrength?: boolean;
}

// ── Strength scoring ─────────────────────────────────────────
// Each criterion adds one point. The bar fills proportionally.

type StrengthLevel = {
  score:  number;     // 0–5
  label:  string;
  color:  'danger' | 'warning' | 'success';
  width:  number;     // % for progress bar
};

function scorePassword(password: string): StrengthLevel {
  if (!password) return { score: 0, label: '', color: 'danger', width: 0 };

  let score = 0;
  if (password.length >= 8)              score++;
  if (/[A-Z]/.test(password))            score++;
  if (/[a-z]/.test(password))            score++;
  if (/\d/.test(password))               score++;
  if (/[@$!%*?&^#~]/.test(password))     score++;

  const levels: StrengthLevel[] = [
    { score: 0, label: '',            color: 'danger',  width:  0  },
    { score: 1, label: 'Very Weak',   color: 'danger',  width: 20  },
    { score: 2, label: 'Weak',        color: 'danger',  width: 40  },
    { score: 3, label: 'Fair',        color: 'warning', width: 60  },
    { score: 4, label: 'Good',        color: 'warning', width: 80  },
    { score: 5, label: 'Strong',      color: 'success', width: 100 },
  ];

  return levels[score];
}

// ── Component ─────────────────────────────────────────────────

export function PasswordInput({
  label,
  id,
  error,
  touched,
  required,
  showStrength = false,
  value,
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  const showError = Boolean(error && touched);
  const strength  = showStrength ? scorePassword(String(value ?? '')) : null;
  const errorId   = `${id}-error`;
  const strengthId = `${id}-strength`;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold mb-1">
        {label}
        {required && (
          <span className="text-danger ms-1" aria-hidden="true">*</span>
        )}
      </label>

      {/* input-group: fuses the show/hide button to the right edge */}
      <div className="input-group">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          // is-invalid goes on the input itself — the error message lives
          // OUTSIDE this input-group div (see below) to avoid Bootstrap's
          // sibling-selector bug with buttons inside input-groups.
          className={`form-control${showError ? ' is-invalid' : ''}`}
          aria-required={required}
          aria-invalid={showError}
          aria-describedby={
            [showError ? errorId : undefined, strength ? strengthId : undefined]
              .filter(Boolean)
              .join(' ') || undefined
          }
          {...inputProps}
        />

        {/* Show / hide toggle */}
        <button
          type="button"
          className={`btn btn-outline-secondary${showError ? ' border-danger' : ''}`}
          onClick={() => setVisible((v) => !v)}
          tabIndex={-1}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
        </button>
      </div>

      {/* Error message — OUTSIDE .input-group to work around Bootstrap bug */}
      {showError && (
        <div id={errorId} className="text-danger small mt-1" role="alert">
          <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Strength meter — only when showStrength=true and user has typed.
          Height and transition live in .progress-xs (_components.scss).
          Dynamic width must be inline — Bootstrap's own docs use this pattern. */}
      {strength && strength.width > 0 && (
        <div id={strengthId} className="mt-2" aria-live="polite">
          <div
            className="progress progress-xs"
            role="progressbar"
            aria-valuenow={strength.width}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Password strength: ${strength.label}`}
          >
            <div
              className={`progress-bar bg-${strength.color}`}
              style={{ width: `${strength.width}%` }}
            />
          </div>
          <div className={`small mt-1 text-${strength.color}`}>
            {strength.label}
          </div>
        </div>
      )}
    </div>
  );
}
