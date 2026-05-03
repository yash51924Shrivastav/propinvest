// All validators return `true` on success or an error string on failure.
// This shape lets FormField show errors without extra wrappers.

export const validators = {
  // ── Auth ──────────────────────────────────────────────────
  email:    (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
  phone:    (v: string) => /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit Indian mobile number.',
  password: (v: string) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(v) ||
    'Password must be 8+ chars with uppercase, lowercase, number and special character.',
  required: (v: string) => v.trim().length > 0 || 'This field is required.',
  otp:      (v: string) => /^\d{6}$/.test(v) || 'OTP must be exactly 6 digits.',

  // ── KYC ───────────────────────────────────────────────────
  pan:      (v: string) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v) || 'Enter a valid PAN (e.g. ABCDE1234F).',
  aadhaar:  (v: string) => /^\d{12}$/.test(v) || 'Aadhaar must be exactly 12 digits.',
  pincode:  (v: string) => /^\d{6}$/.test(v) || 'Enter a valid 6-digit pincode.',
  ifsc:     (v: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v) || 'Enter a valid IFSC code (e.g. HDFC0001234).',
  dob: (v: string) => {
    if (!v) return 'Date of birth is required.';
    const date = new Date(v);
    const age  = (Date.now() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
    if (age < 18) return 'You must be at least 18 years old.';
    if (age > 100) return 'Enter a valid date of birth.';
    return true;
  },
};
