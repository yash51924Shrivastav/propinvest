import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { OtpInput } from '@/components/forms/OtpInput';
import { AlertBanner } from '@/components/common/AlertBanner';
import { authService, ApiError } from '@/api';
import { ROUTES } from '@/router/routes';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 30;

export function OtpForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const email: string = (location.state as { email?: string })?.email ?? '';

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN);

  const tick = useCallback(() => {
    setResendTimer((t) => (t > 0 ? t - 1 : 0));
  }, []);

  useEffect(() => {
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tick]);

  if (!email) {
    return (
      <div className="text-center py-4">
        <p className="text-muted">No email provided.</p>
        <Link to={ROUTES.SIGNUP} className="btn btn-primary btn-sm">Back to Signup</Link>
      </div>
    );
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setApiError('');
    const otpStr = otp.join('');
    if (otpStr.length < OTP_LENGTH) {
      setApiError('Please enter all 6 digits.');
      return;
    }

    setLoading(true);
    try {
      await authService.verifyOtp({ email, otp: otpStr });
      setSuccessMsg('Email verified! Redirecting to login…');
      setTimeout(() => navigate(ROUTES.LOGIN), 1800);
    } catch (err: unknown) {
      setApiError(err instanceof ApiError ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendTimer > 0) return;
    setApiError('');
    setSuccessMsg('');
    try {
      await authService.resendOtp(email);
      setSuccessMsg('OTP resent to your email.');
      setResendTimer(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(''));
    } catch (err: unknown) {
      setApiError(err instanceof ApiError ? err.message : 'Failed to resend OTP.');
    }
  }

  return (
    <form onSubmit={handleVerify} noValidate>
      <p className="text-muted small text-center mb-4">
        We sent a 6-digit code to <strong>{email}</strong>.
        <br />
        <span className="text-success">(Mock OTP: <strong>654321</strong>)</span>
      </p>

      <AlertBanner message={apiError} onDismiss={() => setApiError('')} />
      <AlertBanner message={successMsg} variant="success" />

      <div className="mb-4">
        <OtpInput value={otp} onChange={setOtp} length={OTP_LENGTH} />
      </div>

      <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" />
            Verifying…
          </>
        ) : (
          'Verify Email'
        )}
      </button>

      <div className="text-center mt-3">
        {resendTimer > 0 ? (
          <span className="small text-muted">Resend OTP in {resendTimer}s</span>
        ) : (
          <button type="button" className="btn btn-link btn-sm p-0" onClick={handleResend}>
            Resend OTP
          </button>
        )}
      </div>

      <p className="text-center text-muted small mt-3 mb-0">
        <Link to={ROUTES.SIGNUP} className="text-secondary">← Back to Signup</Link>
      </p>
    </form>
  );
}
