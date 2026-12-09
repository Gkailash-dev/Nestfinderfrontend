import { Link } from 'react-router-dom';
import { LogoMark } from './Icons';

export default function Brand({ onDark = false, to = '/' }) {
  return (
    <Link to={to} className={`brand${onDark ? ' on-dark' : ''}`} aria-label="NestFinder home">
      <span className="brand-mark"><LogoMark /></span>
      <span>NestFinder</span>
    </Link>
  );
}
