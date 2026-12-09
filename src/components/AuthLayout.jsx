import { Link } from 'react-router-dom';
import Brand from './Brand';
import { ArrowLeftIcon, CheckIcon } from './Icons';

// Two-column layout on desktop (brand panel + form), single column on mobile.
export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <Brand onDark />
        <div>
          <h2>Find your perfect nest.</h2>
          <p>Houses, shops and parking spaces to rent, listed directly by their owners.</p>
          <ul className="auth-points">
            <li><CheckIcon /> Search by location, type or owner</li>
            <li><CheckIcon /> Contact owners directly</li>
            <li><CheckIcon /> List your own property in minutes</li>
          </ul>
        </div>
        <small>© {new Date().getFullYear()} NestFinder</small>
      </aside>

      <main className="auth-main">
        <div className="auth-top">
          <Brand />
          <Link to="/" className="btn btn-ghost btn-sm"><ArrowLeftIcon /> <span className="hide-xs">Back to&nbsp;</span>Home</Link>
        </div>
        <div className="card auth-card">{children}</div>
      </main>
    </div>
  );
}

export function GoogleButton({ onClick, children }) {
  return (
    <button type="button" className="btn btn-outline btn-lg btn-block" onClick={onClick}>
      {children}
    </button>
  );
}
