import { QueryClient, QueryClientProvider, QueryCache } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { AppRouter } from '@/router/AppRouter';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // Global handler: logs unhandled query errors in one place.
    // In production: forward to your error tracking service (Sentry, Datadog).
    onError: (error) => {
      console.error('[React Query]', error);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime:            60_000,
      retry:                1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    // ErrorBoundary is the outermost safety net — catches anything that
    // escapes the per-page boundaries inside the router.
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
