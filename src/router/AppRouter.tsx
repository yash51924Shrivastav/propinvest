import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from './routes';
import { ProtectedRoute }  from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { MainLayout }      from '@/components/layout/MainLayout';
import { Spinner }         from '@/components/common/Spinner';
import { NotFoundPage }    from '@/components/common/NotFoundPage';

// Every page is a separate lazy chunk — the user only downloads code for
// the page they actually visit.
const SignupPage          = lazy(() => import('@/features/auth/SignupPage'));
const OtpPage             = lazy(() => import('@/features/auth/OtpPage'));
const LoginPage           = lazy(() => import('@/features/auth/LoginPage'));
const ForgotPasswordPage  = lazy(() => import('@/features/auth/ForgotPasswordPage'));
const PropertiesPage      = lazy(() => import('@/features/properties/PropertiesPage'));
const PropertyDetailPage  = lazy(() => import('@/features/properties/PropertyDetailPage'));
const ProfilePage         = lazy(() => import('@/features/profile/ProfilePage'));
const KycPage             = lazy(() => import('@/features/kyc/KycPage'));

function PageLoader() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <Spinner />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>

          <Route path={ROUTES.ROOT} element={<Navigate to={ROUTES.LOGIN} replace />} />

          {/* ── Public auth routes ──────────────────────────────── */}
          <Route path={ROUTES.SIGNUP}           element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />
          <Route path={ROUTES.VERIFY}           element={<PublicOnlyRoute><OtpPage /></PublicOnlyRoute>} />
          <Route path={ROUTES.LOGIN}            element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path={ROUTES.FORGOT_PASSWORD}  element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />

          {/* ── Protected app shell ─────────────────────────────── */}
          {/* Adding a new protected page: create the component, add one <Route> here. Done. */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path={ROUTES.PROPERTIES}      element={<PropertiesPage />} />
            <Route path={ROUTES.PROPERTY_DETAIL} element={<PropertyDetailPage />} />
            <Route path={ROUTES.PROFILE}         element={<ProfilePage />} />
            <Route path={ROUTES.KYC}             element={<KycPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />

        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
