import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <div className="container flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="col-12 col-sm-9 col-md-7 col-lg-5 col-xl-4">
          <div className="text-center mb-4">
            <span className="fs-3 fw-bold text-primary">
              <i className="bi bi-building-fill-check me-2" />
              PropInvest
            </span>
            <h1 className="h4 fw-bold mt-3 mb-1">{title}</h1>
            {subtitle && <p className="text-muted small">{subtitle}</p>}
          </div>
          <div className="card auth-card shadow-sm border-0 rounded-3">
            <div className="card-body p-4">{children}</div>
          </div>
          <p className="text-center text-muted small mt-3">
            <i className="bi bi-shield-lock me-1" />
            Secured with 256-bit SSL encryption
          </p>
        </div>
      </div>
    </div>
  );
}
