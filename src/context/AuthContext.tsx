import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { AuthState, AuthUser } from '@/types';

// Token validity: 30 days. Checked on every session restore so stale
// tokens never silently authenticate users after a prolonged absence.
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// ── Actions ───────────────────────────────────────────────────
type AuthAction =
  | { type: 'LOGIN';       payload: { user: AuthUser; token: string; expiresAt: number } }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE';     payload: AuthState }
  | { type: 'SET_RESTORING'; payload: boolean };

// ── Reducer ───────────────────────────────────────────────────
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user:            action.payload.user,
        token:           action.payload.token,
        expiresAt:       action.payload.expiresAt,
        isAuthenticated: true,
        isRestoring:     false,
      };
    case 'LOGOUT':
      return { ...initialState, isRestoring: false };
    case 'RESTORE':
      return { ...action.payload, isRestoring: false };
    case 'SET_RESTORING':
      return { ...state, isRestoring: action.payload };
    default:
      return state;
  }
}

const initialState: AuthState = {
  user:            null,
  token:           null,
  expiresAt:       null,
  isAuthenticated: false,
  // Start as true so ProtectedRoute renders a loader instead of
  // flashing a redirect to /login before localStorage is read.
  isRestoring:     true,
};

// ── Context ───────────────────────────────────────────────────
interface AuthContextValue extends AuthState {
  login:  (user: AuthUser, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // On mount: restore persisted session, check token expiry, then
  // set isRestoring=false so route guards can make their decision.
  useEffect(() => {
    try {
      const stored = localStorage.getItem('auth');
      if (stored) {
        const parsed: AuthState = JSON.parse(stored);
        // Reject expired tokens — forces re-login rather than silently
        // treating a stale session as valid.
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem('auth');
        } else {
          dispatch({ type: 'RESTORE', payload: parsed });
          return; // SET_RESTORING handled inside RESTORE
        }
      }
    } catch {
      localStorage.removeItem('auth');
    }
    dispatch({ type: 'SET_RESTORING', payload: false });
  }, []);

  // Persist authenticated state; clear storage on logout.
  useEffect(() => {
    if (state.isRestoring) return;
    if (state.isAuthenticated) {
      localStorage.setItem('auth', JSON.stringify(state));
    } else {
      localStorage.removeItem('auth');
    }
  }, [state]);

  const login = (user: AuthUser, token: string) =>
    dispatch({
      type: 'LOGIN',
      payload: { user, token, expiresAt: Date.now() + TOKEN_TTL_MS },
    });

  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────
// Co-exporting a hook from a component file is intentional here — this is
// the standard React context pattern. Fast-refresh still works correctly
// because the hook is a pure function that does not render anything.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
