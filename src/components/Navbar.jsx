import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import { clearSession, isAdminRole, useSession } from '../services/session';
import { XIcon as CloseIcon, LoginIcon, LogoutIcon, MenuIcon } from './Icons';

// Top navigation shared by the public and user pages.
// `logoutTo` keeps each page's existing post-logout destination.
// `assumeSignedIn` is for pages only reached after signing in (e.g. after Google
// sign-in, where nothing is stored locally), so Log out is always offered there.
export default function Navbar({ logoutTo = '/', assumeSignedIn = false }) {
  const session = useSession();
  const loggedIn = session.loggedIn || assumeSignedIn;
  const { role } = session;
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const closeMenu = () => setOpen(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function handleLogout() {
    clearSession();
    setOpen(false);
    navigate(logoutTo);
  }

  const links = loggedIn
    ? [
        { to: '/', label: 'Home', end: true },
        { to: '/user/user_product', label: 'Browse properties' },
        { to: '/add-property', label: 'List a property' },
        ...(isAdminRole(role) ? [{ to: '/admin/dashboard', label: 'Admin' }] : []),
      ]
    : [{ to: '/', label: 'Home', end: true }];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Brand />

        <nav className="nav-links" aria-label="Main">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">{l.label}</NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {loggedIn ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogoutIcon /> Log out
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="icon-btn nav-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(o => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <nav className="container" aria-label="Mobile">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end} className="mobile-link" onClick={closeMenu}>{l.label}</NavLink>
            ))}
            <div className="mobile-actions">
              {loggedIn ? (
                <button type="button" className="btn btn-outline btn-block" onClick={handleLogout}>
                  <LogoutIcon /> Log out
                </button>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline btn-block" onClick={closeMenu}><LoginIcon /> Sign in</Link>
                  <Link to="/signup" className="btn btn-primary btn-block" onClick={closeMenu}>Sign up</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
