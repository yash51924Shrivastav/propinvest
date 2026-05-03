// LoginPage — orchestrates the login flow.
//
// Owns:
//   - API call lifecycle via useLoginApi
//   - AuthContext update (auth.login) on success
//   - Navigation to the protected page the user came from, or /properties
//
// Delegates:
//   - Field state + client validation → useLoginForm (inside LoginForm)
//   - Rendering                       → LoginForm

import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { LoginForm } from './components/LoginForm';
import { useLoginApi } from '@/hooks/useLoginApi';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/router/routes';
import type { LoginPayload } from '@/types';

export default function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const loginApi  = useLoginApi();

  // Where to redirect after a successful login.
  // ProtectedRoute stores the attempted path in location.state.from.
  const from: string =
    (location.state as { from?: { pathname: string } })?.from?.pathname ??
    ROUTES.PROPERTIES;

  // When the API call succeeds, update AuthContext then redirect.
  useEffect(() => {
    if (loginApi.isSuccess && loginApi.data) {
      login(loginApi.data.user, loginApi.data.token);
      navigate(from, { replace: true });
    }
  }, [loginApi.isSuccess, loginApi.data, login, navigate, from]);

  function handleSubmit(payload: LoginPayload) {
    loginApi.submit(payload);
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Login to manage your investment portfolio."
    >
      <LoginForm
        onSubmit={handleSubmit}
        isLoading={loginApi.isLoading}
        serverError={loginApi.errorMessage}
        onDismissError={loginApi.reset}
        isUnverified={loginApi.isUnverified}
      />
    </AuthLayout>
  );
}
