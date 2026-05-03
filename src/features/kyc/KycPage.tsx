// KycPage — KYC entry point and status screen.
//
// Design decision:
//   KYC is handled by a third-party provider (e.g. Onfido, Digilocker,
//   CKYC). This platform does NOT collect raw PAN / Aadhaar / bank
//   credentials in its own form — that responsibility belongs entirely to
//   the regulated identity provider.
//
//   User flow:
//     1. User lands here and sees their current KYC status (KycStatusCard).
//     2. If not started / rejected: they click "Start Verification".
//     3. A confirmation panel explains what will happen, then "Confirm" calls
//        kycService.startVerification → sets status to 'pending' in the mock.
//        In production this step would open / redirect to the provider widget.
//     4. Once pending / approved: KycStatusCard shows the appropriate state.

import { useState }          from 'react';
import { PageContainer }     from '@/components/layout/PageContainer';
import { KycStatusCard }     from '@/components/common/KycStatusCard';
import { AlertBanner }       from '@/components/common/AlertBanner';
import { Spinner }           from '@/components/common/Spinner';
import { useKyc }            from '@/hooks/useKyc';

export default function KycPage() {
  const kyc    = useKyc();
  const status = kyc.kycRecord?.status ?? 'not_started';
  const canStart = status === 'not_started' || status === 'rejected';

  if (kyc.isStatusLoading) {
    return (
      <div className="py-5">
        <Spinner label="Loading KYC status…" />
      </div>
    );
  }

  return (
    <PageContainer
      title="Identity Verification (KYC)"
      subtitle="Verify your identity to comply with SEBI regulations and unlock all investment features."
    >
      {/* Current status */}
      <KycStatusCard
        status={status}
        submittedAt={kyc.kycRecord?.submittedAt}
        rejectionReason={kyc.kycRecord?.rejectionReason}
        showAction={false}
        className="mb-4"
      />

      {/* Verification launcher — only when action is needed */}
      {canStart && (
        <VerificationLauncher
          isRejected={status === 'rejected'}
          isStarting={kyc.isStarting}
          isSuccess={kyc.isStartSuccess}
          error={kyc.startError}
          onStart={kyc.startVerification}
          onReset={kyc.resetStart}
        />
      )}

    </PageContainer>
  );
}

// ── Verification launcher panel ───────────────────────────────
// Explains the third-party flow and lets the user trigger it.

interface LauncherProps {
  isRejected: boolean;
  isStarting: boolean;
  isSuccess:  boolean;
  error:      string;
  onStart:    () => Promise<unknown>;
  onReset:    () => void;
}

function VerificationLauncher({ isRejected, isStarting, isSuccess, error, onStart, onReset }: LauncherProps) {
  const [confirmed, setConfirmed] = useState(false);

  if (isSuccess) {
    return (
      <div className="card border-0 shadow-sm p-5 text-center">
        <i className="bi bi-check-circle-fill display-4 text-success mb-3 d-block" aria-hidden="true" />
        <h5 className="fw-bold mb-2">Verification Initiated</h5>
        <p className="text-muted small mb-0">
          Your identity check is now under review. We'll email you once it's complete — usually within 1–2 business days.
        </p>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm">

      {/* Panel header */}
      <div className="card-header bg-white fw-semibold">
        <i className="bi bi-shield-lock me-2 text-primary" aria-hidden="true" />
        {isRejected ? 'Restart Identity Verification' : 'Start Identity Verification'}
      </div>

      <div className="card-body p-4">

        {/* What to expect */}
        <p className="text-muted small mb-3">
          Your identity will be verified by a regulated third-party provider.
          The platform never stores your raw identity documents — all data is
          handled securely by the provider under applicable data-protection law.
        </p>

        <div className="row g-3 mb-4">
          {[
            { step: '1', icon: 'bi-camera',           label: 'Document Capture',  desc: 'Photograph your government-issued ID.' },
            { step: '2', icon: 'bi-person-bounding-box', label: 'Liveness Check', desc: 'A quick selfie to confirm you are present.' },
            { step: '3', icon: 'bi-hourglass-split',  label: 'Automated Review',  desc: 'Results delivered within 1–2 business days.' },
          ].map(({ step, icon, label, desc }) => (
            <div key={step} className="col-sm-4">
              <div className="d-flex align-items-start gap-3">
                <div className="kyc-step-circle rounded-circle bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center fw-bold small flex-shrink-0">
                  <i className={`bi ${icon}`} aria-hidden="true" />
                </div>
                <div>
                  <div className="fw-semibold small">{label}</div>
                  <div className="text-muted text-xs">{desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Consent checkbox */}
        {!confirmed && (
          <div className="form-check mb-4">
            <input
              id="kyc-consent"
              type="checkbox"
              className="form-check-input"
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            <label htmlFor="kyc-consent" className="form-check-label small text-muted">
              I consent to share my identity information with the verification provider for the
              purpose of SEBI-mandated KYC compliance.
            </label>
          </div>
        )}

        {/* Error */}
        <AlertBanner message={error} onDismiss={onReset} />

        {/* Demo notice */}
        <div className="alert alert-info d-flex gap-2 py-2 small mb-4" role="note">
          <i className="bi bi-info-circle-fill flex-shrink-0 mt-1" aria-hidden="true" />
          <span>
            <strong>Demo mode:</strong> Clicking "Launch Verification" simulates the provider
            callback and sets your status to <em>Pending review</em>.
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary fw-semibold px-4"
          disabled={!confirmed || isStarting}
          aria-busy={isStarting}
          onClick={() => onStart()}
        >
          {isStarting ? (
            <span className="d-flex align-items-center gap-2">
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
              Launching…
            </span>
          ) : (
            <>
              <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
              Launch Verification
            </>
          )}
        </button>

      </div>
    </div>
  );
}
