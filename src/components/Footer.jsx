import { Link } from 'react-router-dom';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Brand onDark />
          <p>Houses, shops and parking spaces to rent, listed directly by their owners.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/signup">Create account</Link>
        </nav>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} NestFinder</div>
    </footer>
  );
}
