import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/common/Spinner';
import { ROUTES } from './routes';
import type { ReactNode } from 'react';

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isRestoring } = useAuth();

  // Wait for session restore before deciding — same reason as ProtectedRoute.
  if (isRestoring) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <Spinner />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.PROPERTIES} replace />;
  }

  return <>{children}</>;
}
