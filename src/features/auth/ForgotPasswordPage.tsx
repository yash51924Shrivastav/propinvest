import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout }   from '@/components/layout/AuthLayout';
import { FormField }    from '@/components/forms/FormField';
import { AlertBanner }  from '@/components/common/AlertBanner';
import { authService }  from '@/api';
import { validators }   from '@/utils/validators';
import { ROUTES }       from '@/router/routes';

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [error,   setError]   = useState('');

  const emailError  = validators.email(email);
  const showError   = touched && emailError !== true ? String(emailError) : '';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (emailError !== true) return;

    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered email and we'll send you a reset link."
    >
      {sent ? (
        <div className="text-center py-2">
          <i className="bi bi-envelope-check-fill display-5 text-success mb-3 d-block" aria-hidden="true" />
          <h6 className="fw-bold mb-2">Check your inbox</h6>
          <p className="text-muted small mb-4">
            If <strong>{email}</strong> is registered, you'll receive a password reset link shortly. Check your spam folder if you don't see it.
          </p>
          <Link to={ROUTES.LOGIN} className="btn btn-primary w-100 fw-semibold">
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <AlertBanner message={error} onDismiss={() => setError('')} />

          <FormField
            label="Email Address"
            id="forgot-email"
            type="email"
            placeholder="you@example.com"
            required
            autoComplete="email"
            value={email}
            touched={touched}
            error={showError}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            disabled={loading}
          />

          <button
            type="submit"
            className="btn btn-primary w-100 fw-semibold mt-1"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Sending…</>
            ) : (
              'Send Reset Link'
            )}
          </button>

          <p className="text-center text-muted small mt-3 mb-0">
            Remember your password?{' '}
            <Link to={ROUTES.LOGIN} className="text-primary fw-semibold">Login</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
