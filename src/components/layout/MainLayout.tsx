// MainLayout is a React Router v6 *layout route* component.
//
// Instead of accepting {children}, it renders <Outlet /> — React Router
// injects the matched child route's element there automatically.
//
// This means individual pages (PropertiesPage etc.) do NOT need to
// import or wrap themselves in MainLayout. The router drives composition.
//
// To add a new protected page:
//   1. Create the page component.
//   2. Add a <Route> inside the layout route in AppRouter.tsx.
//   Done — Navbar and Footer appear automatically.

import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1 bg-light" id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
