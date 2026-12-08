import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = {
  '/my-parcels': 'My Parcels',
  '/book': 'Book Parcel',
  '/agent': 'Agent Panel',
};

function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!token) {
    return null;
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  const brandTarget = role === 'agent' ? '/agent' : '/my-parcels';
  const currentTitle = PAGE_TITLES[location.pathname] || 'Dashboard';

  return (
    <aside className="sidebar" aria-label="Primary Sidebar">
      <div className="sidebar-top">
        <Link to={brandTarget} className="sidebar-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <div>
            <span className="brand-text">SwiftParcel</span>
            <span className="brand-sub">{currentTitle}</span>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {role === 'customer' && (
            <>
              <NavLink
                to="/my-parcels"
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
                <span>My Parcels</span>
              </NavLink>

              <NavLink
                to="/book"
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>Book Parcel</span>
              </NavLink>
            </>
          )}

          {role === 'agent' && (
            <NavLink
              to="/agent"
              className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Agent Panel</span>
            </NavLink>
          )}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar" aria-hidden="true">
            {(customer?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="user-meta">
            <span className="user-name">{customer?.name || 'User'}</span>
            <span className="user-role">{role}</span>
          </div>
        </div>
        <button type="button" onClick={handleLogout} className="btn-logout-sidebar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default NavBar;
