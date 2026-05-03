# PropertyInvest — Regulated Investment Platform Frontend

A production-ready frontend for a SEBI-compliant fractional real estate investment platform, built with React 18, Vite, TypeScript, and Bootstrap 5.

---

## Tech Stack

| Layer          | Technology                                      |
| -------------- | ----------------------------------------------- |
| Framework      | React 18 + Vite                                 |
| Language       | TypeScript (strict mode)                        |
| Styling        | Bootstrap 5 (single shared SCSS theme)          |
| Icons          | Bootstrap Icons                                 |
| Routing        | React Router v6 (lazy-loaded routes)            |
| Server state   | TanStack React Query v5                         |
| Global state   | React Context API (AuthContext)                 |
| Forms          | Custom hooks + validators (no external library) |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
npm install
```

### Environment variables

Copy `.env.example` to `.env.local` and adjust as needed:

```bash
cp .env.example .env.local
```

| Variable                    | Default | Description                          |
| --------------------------- | ------- | ------------------------------------ |
| `VITE_API_URL`              | —       | Base URL for the real backend API    |
| `VITE_ENABLE_QUERY_DEVTOOLS`| `false` | Show React Query DevTools panel      |

### Development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Production build

```bash
npm run build
npm run preview   # serve the dist/ folder locally
```

### Type check (without emitting)

```bash
npx tsc --noEmit
```

---

## Demo credentials

| Email              | Password    | State                        |
| ------------------ | ----------- | ---------------------------- |
| `demo@example.com` | `Demo@1234` | Verified, KYC not started    |
| `admin@example.com`| `Admin@1234`| Verified, KYC approved       |

OTP verification: any 6-digit code is accepted in demo mode.

---

## Project Structure

```
src/
├── api/                  # Mock API layer (swap to real HTTP client here)
│   ├── client.ts         # mockDelay / mockError utilities
│   ├── mockStore.ts      # Shared in-memory user store
│   ├── ApiError.ts       # Typed error class
│   ├── mockData/         # JSON fixtures (users, properties)
│   └── services/         # authService · propertyService · profileService · kycService
│
├── components/
│   ├── common/           # AlertBanner · DocumentList · ErrorBoundary
│   │                     # KycStatusCard · NotFoundPage · SkeletonCard · Spinner
│   ├── forms/            # FormField · OtpInput · PasswordInput
│   └── layout/           # AuthLayout · Footer · MainLayout · Navbar · PageContainer
│
├── context/
│   └── AuthContext.tsx   # Global auth state (token, expiry, restore)
│
├── features/
│   ├── auth/             # LoginPage · SignupPage · OtpPage · ForgotPasswordPage
│   │   └── components/   # LoginForm · SignupForm · OtpForm
│   ├── kyc/              # KycPage (third-party flow launcher)
│   ├── profile/          # ProfilePage
│   └── properties/       # PropertiesPage · PropertyDetailPage
│       └── components/   # FilterPanel · FinancialSummaryCard · PaginationBar
│                         # PropertyCard · PropertyGrid · SkeletonCard
│
├── hooks/                # useFilters · useKyc · useLoginApi · useLoginForm
│                         # useProfile · useProperties · usePropertyById
│                         # useSignupApi · useSignupForm
│
├── router/               # AppRouter · ProtectedRoute · PublicOnlyRoute · routes.ts
│
├── styles/               # SCSS design system (single entry: index.scss)
│   ├── _bootstrap.scss   # Bootstrap variable overrides
│   ├── _components.scss  # Structural component classes
│   ├── _tokens.scss      # Token documentation
│   ├── _utilities.scss   # Single-purpose utility classes
│   └── themes/           # _default.scss · _whitelabel.scss
│
├── types/                # index.ts — all shared TypeScript interfaces
└── utils/                # formatters.ts · validators.ts
```

---

## Key Features

### Investor Onboarding
- Sign up with full name, email, phone, and password
- OTP email verification (6-digit code)
- Login with email/password
- Forgot password flow (email-based)

### Property Listings
- Responsive grid with `PropertyCard` (image, title, location, min price, yield)
- `FilterPanel` with search, location, price ceiling, and yield floor filters
- Active filter chips for at-a-glance visibility
- URL-persisted filters and pagination (shareable links)
- Background refetch indicator while filter changes resolve

### Property Detail
- Full-width hero image with status/type badges
- Metric tiles: yield, min investment, tenure, listed date
- Funding progress bar
- Description and key highlights
- **Documents & Disclosures** section (`DocumentList`)
- **Investment Calculator** (`FinancialSummaryCard`) — sticky sidebar with live return projection

### KYC Verification
- `KycStatusCard` — reusable status display (not started / pending / approved / rejected)
- Third-party flow launcher — no raw PAN/Aadhaar collected by this platform
- Consent checkbox before initiating the provider widget

### User Profile
- View and update display name and phone number
- KYC status summary card with quick-link to the KYC page

---

## Design System

All styling flows through `src/styles/index.scss` — the only SCSS file imported in the app.

**Rules:**
1. Use Bootstrap utility classes first. Add custom classes only for structural patterns.
2. All tokens live in `themes/_default.scss` as CSS custom properties (`--pi-*`).
3. Bootstrap Sass variables in `_bootstrap.scss` must stay in sync with `themes/_default.scss`.
4. No inline `style={{}}` attributes except where Bootstrap explicitly requires them (e.g. progress-bar `width`).
5. To white-label at runtime: override `--pi-*` properties with a `<style>` tag injection (no rebuild needed).
6. To white-label at build time: swap `@import 'themes/default'` to `@import 'themes/whitelabel'`.

---

## Architecture Decisions

| Concern           | Choice                                    | Reason                                                          |
| ----------------- | ----------------------------------------- | --------------------------------------------------------------- |
| Server state      | React Query                               | Caching, background refetch, loading/error states out of the box |
| Global client state | Context API                             | Auth state is simple; Redux/Zustand would be overengineered     |
| URL state         | `useSearchParams`                         | Filters and pagination are shareable and browser-history-friendly |
| Forms             | Custom hooks + validators                 | Full control, no external form library dependency               |
| KYC               | Third-party provider (mock: `kycService`) | Platform must not handle raw identity docs under data-protection law |
| Code splitting    | `React.lazy` + `Suspense` per page        | Reduces initial bundle; each page loads on demand               |

---

## Switching to a Real Backend

1. Replace `mockDelay` / `mockError` calls in `src/api/services/` with `fetch` (or Axios) calls against `import.meta.env.VITE_API_URL`.
2. Update `authService.login` to store the JWT returned by the real endpoint.
3. Add an `Authorization: Bearer <token>` header in a central `client.ts` interceptor.
4. Remove `src/api/mockData/` and `src/api/mockStore.ts`.
5. Wire `kycService.startVerification` to your chosen identity provider's SDK (Onfido, Digilocker, etc.).

---

## License

MIT
