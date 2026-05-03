// AlertBanner — dismissible feedback banner.
//
// Bootstrap classes used:
//   alert alert-{variant}      → background colour + border
//   alert-dismissible          → reserves space for the close button
//   d-flex align-items-start   → icon + text side-by-side
//
// Accessibility:
//   role="alert" + aria-live="assertive" → screen readers announce error messages
//   role="status" + aria-live="polite"   → screen readers announce success/info
//   aria-label on close button

export type AlertVariant = 'danger' | 'success' | 'warning' | 'info';

interface AlertBannerProps {
  message: string;
  variant?: AlertVariant;
  onDismiss?: () => void;
}

const ICON: Record<AlertVariant, string> = {
  danger:  'bi-x-circle-fill',
  success: 'bi-check-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  info:    'bi-info-circle-fill',
};

// Errors need assertive (announced immediately).
// Non-errors use polite (waits for the user to be idle).
const LIVE_REGION: Record<AlertVariant, 'assertive' | 'polite'> = {
  danger:  'assertive',
  success: 'polite',
  warning: 'assertive',
  info:    'polite',
};

export function AlertBanner({ message, variant = 'danger', onDismiss }: AlertBannerProps) {
  if (!message) return null;

  const isError = variant === 'danger' || variant === 'warning';

  return (
    <div
      className={`alert alert-${variant} d-flex align-items-start gap-2 mb-3 py-2 px-3`}
      role={isError ? 'alert' : 'status'}
      aria-live={LIVE_REGION[variant]}
      aria-atomic="true"
    >
      <i
        className={`bi ${ICON[variant]} flex-shrink-0 mt-1`}
        aria-hidden="true"
      />
      <span className="flex-grow-1 small">{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="btn-close btn-sm flex-shrink-0"
          onClick={onDismiss}
          aria-label="Dismiss this message"
        />
      )}
    </div>
  );
}
