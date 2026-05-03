// Single source of truth for all URL paths.
// Never write a route string literal anywhere else.

export const ROUTES = {
  ROOT: '/',

  // Public / auth flow
  LOGIN:            '/login',
  SIGNUP:           '/signup',
  VERIFY:           '/verify',
  FORGOT_PASSWORD:  '/forgot-password',

  // Protected app
  PROPERTIES:       '/properties',
  PROPERTY_DETAIL:  '/properties/:id',   // use buildRoute.propertyDetail(id) for links
  PROFILE:          '/profile',
  KYC:              '/kyc',
} as const;

// Dynamic route builders — use these instead of template literals in components.
export const buildRoute = {
  propertyDetail: (id: string) => `/properties/${id}`,
};

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
