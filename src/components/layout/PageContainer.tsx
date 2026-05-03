// PageContainer — the standard inner wrapper for every protected page.
//
// Responsibilities:
//   - Bootstrap .container responsive width cap
//   - Consistent vertical padding (py-5)
//   - Optional page heading block (title + subtitle)
//   - Optional right-side header action slot (badge, button, etc.)
//
// Usage:
//   <PageContainer title="Investment Opportunities" subtitle="...">
//     {/* page content */}
//   </PageContainer>
//
//   <PageContainer title="Dashboard" action={<SomeBadge />}>
//     {/* page content */}
//   </PageContainer>
//
// Never write <div className="container py-5"> directly in a page — use this.

import type { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageContainer({ children, title, subtitle, action }: PageContainerProps) {
  const hasHeader = title || subtitle || action;

  return (
    <div className="container py-5">
      {hasHeader && (
        <div className="mb-4 d-flex align-items-start justify-content-between flex-wrap gap-3">
          <div>
            {title && <h2 className="fw-bold mb-1">{title}</h2>}
            {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
