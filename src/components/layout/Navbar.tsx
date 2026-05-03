import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth }  from '@/context/AuthContext';
import { ROUTES }   from '@/router/routes';

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `nav-link${isActive ? ' active fw-semibold' : ''}`;
}

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate(ROUTES.LOGIN);
  }

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm" aria-label="Main navigation">
        <div className="container">

          <NavLink className="navbar-brand fw-bold fs-5 d-flex align-items-center gap-2" to={ROUTES.PROPERTIES}>
            <i className="bi bi-building-fill-check" aria-hidden="true" />
            PropInvest
          </NavLink>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">

              {isAuthenticated ? (
                <>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to={ROUTES.PROPERTIES}>
                      <i className="bi bi-grid-fill me-1" aria-hidden="true" />
                      Properties
                    </NavLink>
                  </li>

                  {/* User dropdown */}
                  <li className="nav-item dropdown">
                    <button
                      className="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-2 ms-lg-1"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                      aria-label="User menu"
                    >
                      <i className="bi bi-person-circle" aria-hidden="true" />
                      <span>{user?.fullName.split(' ')[0]}</span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-1">
                      <li>
                        <span className="dropdown-item-text small text-muted py-2">
                          <i className="bi bi-envelope me-2 text-primary" aria-hidden="true" />
                          {user?.email}
                        </span>
                      </li>
                      <li><hr className="dropdown-divider my-1" /></li>
                      <li>
                        <Link className="dropdown-item py-2" to={ROUTES.PROFILE}>
                          <i className="bi bi-person me-2 text-muted" aria-hidden="true" />
                          My Profile
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2" to={ROUTES.KYC}>
                          <i className="bi bi-file-earmark-check me-2 text-muted" aria-hidden="true" />
                          KYC Status
                        </Link>
                      </li>
                      <li><hr className="dropdown-divider my-1" /></li>
                      <li>
                        <button className="dropdown-item text-danger py-2" onClick={handleLogout}>
                          <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
                          Logout
                        </button>
                      </li>
                    </ul>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to={ROUTES.LOGIN}>Login</NavLink>
                  </li>
                  <li className="nav-item ms-lg-1">
                    <NavLink className="btn btn-light btn-sm fw-semibold px-3" to={ROUTES.SIGNUP}>
                      Get Started
                    </NavLink>
                  </li>
                </>
              )}

            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
