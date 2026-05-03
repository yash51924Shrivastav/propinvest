// KycStatusCard — standalone, side-effect-free status display.
//
// Renders the current KYC state with an appropriate icon, badge, and
// optional action link. Use it anywhere you need to surface KYC status
// (KycPage, ProfilePage sidebar, account settings, etc.).
//
// Props:
//   status          — current KYC status
//   submittedAt     — ISO date string shown when status is pending/approved
//   rejectionReason — error copy shown when status is rejected
//   showAction      — whether to render the CTA link (default: true)
//   className       — extra class names for the wrapper card

import { Link } from 'react-router-dom';
import type { KycStatus } from '@/types';
import { ROUTES } from '@/router/routes';

const STATUS_CONFIG: Record<
  KycStatus,
  { variant: 'success' | 'warning' | 'info' | 'danger'; icon: string; title: string; body: string }
> = {
  not_started: {
    variant: 'info',
    icon:    'bi-id-card',
    title:   'KYC Not Started',
    body:    'Complete identity verification to unlock all investment features. The process is quick and fully digital.',
  },
  pending: {
    variant: 'warning',
    icon:    'bi-hourglass-split',
    title:   'Verification Under Review',
    body:    'Your identity check is in progress. This typically takes 1–2 business days. No action required.',
  },
  approved: {
    variant: 'success',
    icon:    'bi-patch-check-fill',
    title:   'KYC Approved',
    body:    'Your identity is verified. You can now invest in all available properties.',
  },
  rejected: {
    variant: 'danger',
    icon:    'bi-x-circle-fill',
    title:   'Verification Unsuccessful',
    body:    'The identity check could not be completed. Please restart the verification process.',
  },
};

interface KycStatusCardProps {
  status:           KycStatus;
  submittedAt?:     string;
  rejectionReason?: string;
  showAction?:      boolean;
  className?:       string;
}

export function KycStatusCard({
  status,
  submittedAt,
  rejectionReason,
  showAction = true,
  className  = '',
}: KycStatusCardProps) {
  const cfg = STATUS_CONFIG[status];

  return (
    <div
      className={`card border-0 border-start border-4 border-${cfg.variant} shadow-sm ${className}`}
      role="status"
      aria-label={`KYC status: ${cfg.title}`}
    >
      <div className="card-body d-flex align-items-start gap-3">

        {/* Icon */}
        <i
          className={`bi ${cfg.icon} fs-3 text-${cfg.variant} flex-shrink-0 mt-1`}
          aria-hidden="true"
        />

        <div className="flex-grow-1">

          {/* Title + badge */}
          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
            <span className="fw-bold">{cfg.title}</span>
            <span
              className={`badge bg-${cfg.variant}-subtle text-${cfg.variant} border border-${cfg.variant}-subtle`}
            >
              {status.replace('_', '\u00A0')}
            </span>
          </div>

          {/* Body copy */}
          <p className="text-muted small mb-0">{cfg.body}</p>

          {/* Rejection reason */}
          {rejectionReason && (
            <p className="text-danger small mt-1 mb-0">
              <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
              {rejectionReason}
            </p>
          )}

          {/* Submitted timestamp */}
          {submittedAt && (status === 'pending' || status === 'approved') && (
            <p className="text-muted small mt-1 mb-0">
              Submitted on {new Date(submittedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
            </p>
          )}

          {/* CTA */}
          {showAction && (
            <div className="d-flex gap-2 flex-wrap mt-3">
              {status === 'approved' && (
                <Link to={ROUTES.PROPERTIES} className="btn btn-success btn-sm">
                  <i className="bi bi-grid me-1" aria-hidden="true" />
                  Browse Properties
                </Link>
              )}
              {(status === 'not_started' || status === 'rejected') && (
                <Link to={ROUTES.KYC} className="btn btn-primary btn-sm">
                  <i className="bi bi-shield-check me-1" aria-hidden="true" />
                  {status === 'rejected' ? 'Restart Verification' : 'Start KYC'}
                </Link>
              )}
              {status === 'pending' && (
                <span className="text-muted small fst-italic align-self-center">
                  We'll email you once the review is complete.
                </span>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
