// ErrorBoundary — catches render-time errors thrown by any child component tree.
//
// React's error boundary is a class component by necessity (no hooks equivalent).
// Wrap it around route groups or individual pages to prevent a single broken
// component from crashing the entire application.
//
// Usage:
//   <ErrorBoundary>
//     <SomePage />
//   </ErrorBoundary>
//
//   <ErrorBoundary fallback={<MyCustomFallback />}>
//     <SomePage />
//   </ErrorBoundary>

import { Component, type ReactNode, type ErrorInfo } from 'react';
import { ROUTES } from '@/router/routes';

interface Props {
  children:  ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?:   Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production: send to Sentry / Datadog / your error tracking service
    console.error('[ErrorBoundary] Uncaught error:', error);
    console.error('[ErrorBoundary] Component stack:', info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return <DefaultFallback error={this.state.error} onReset={this.handleReset} />;
    }
    return this.props.children;
  }
}

// ── Default fallback UI ───────────────────────────────────────

function DefaultFallback({
  error,
  onReset,
}: {
  error?:   Error;
  onReset?: () => void;
}) {
  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center bg-light"
      role="alert"
    >
      <div className="text-center px-4" style={{ maxWidth: '480px' }}>
        <i className="bi bi-exclamation-triangle-fill display-3 text-warning mb-3 d-block" aria-hidden="true" />
        <h2 className="h4 fw-bold mb-2">Something went wrong</h2>
        <p className="text-muted mb-4">
          An unexpected error occurred. This has been logged and our team will look into it.
        </p>
        {error?.message && (
          <code className="d-block bg-white border rounded-2 p-3 text-danger small mb-4 text-start">
            {error.message}
          </code>
        )}
        <div className="d-flex justify-content-center gap-3">
          {onReset && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onReset}
            >
              <i className="bi bi-arrow-clockwise me-2" aria-hidden="true" />
              Try again
            </button>
          )}
          <a href={ROUTES.PROPERTIES} className="btn btn-outline-secondary">
            <i className="bi bi-house me-2" aria-hidden="true" />
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
