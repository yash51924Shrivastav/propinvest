import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/routes';

export function NotFoundPage() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light px-3">
      <i className="bi bi-building-x display-1 text-muted mb-3" />
      <h1 className="display-4 fw-bold text-dark mb-2">404</h1>
      <p className="text-muted mb-1 fs-5">Page not found</p>
      <p className="text-muted small mb-4">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to={ROUTES.LOGIN} className="btn btn-primary px-4">
        <i className="bi bi-arrow-left me-2" />
        Back to Login
      </Link>
    </div>
  );
}
