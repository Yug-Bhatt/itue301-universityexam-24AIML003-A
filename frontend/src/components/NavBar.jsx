import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const brandTarget = token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={brandTarget} className="brand">
          <span className="brand-badge">SP</span>
          <span className="brand-text">SwiftParcel</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Sign In
            </NavLink>
          )}

          {token && role === 'customer' && (
            <>
              <NavLink
                to="/my-parcels"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                My Parcels
              </NavLink>
              <NavLink
                to="/book"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Book Parcel
              </NavLink>
            </>
          )}

          {token && role === 'agent' && (
            <NavLink
              to="/agent"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Agent Panel
            </NavLink>
          )}

          {token && (
            <div className="nav-user">
              <span className="user-pill">
                {customer?.name} ({role})
              </span>
              <button type="button" onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
