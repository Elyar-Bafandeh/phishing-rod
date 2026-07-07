import { NavLink } from 'react-router-dom';
import Logo from './Logo';

// Instrument-panel shell: a persistent sidenav + a centered content column.
// Collapses to a horizontal bar on narrow screens.
export default function AppShell({ children }) {
  return (
    <div className="shell">
      <nav className="sidenav">
        <NavLink to="/" className="sidenav-brand">
          <Logo />
          <span>Phishing Rod</span>
        </NavLink>

        <div className="nav-group">Analyze</div>
        <NavLink to="/" end className={navClass}>
          <ScanIcon /> New scan
        </NavLink>
        <NavLink to="/history" className={navClass}>
          <HistoryIcon /> History
        </NavLink>

        <p className="sidenav-foot">
          A diagnostic instrument for URL phishing risk. URLs are retrieved
          safely and never opened in your browser.
        </p>
      </nav>

      <main className="content">{children}</main>
    </div>
  );
}

function navClass({ isActive }) {
  return `nav-link${isActive ? ' is-active' : ''}`;
}

/* Neutral line icons — kept grey/black so verdict color stays the only
   meaningful color in the UI. */
function ScanIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
