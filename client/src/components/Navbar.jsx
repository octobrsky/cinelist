import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import Avatar from './Avatar';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  const handleLogout = async () => {
    await logout();
    close();
    toast('You are logged out.', 'info');
    navigate('/');
  };

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={close}>
        Discover
      </NavLink>
      <NavLink to="/watchlist" className={linkClass} onClick={close}>
        My Watchlist
      </NavLink>
    </>
  );

  const account = user ? (
    <>
      <Link
        to={`/profile/${user.username}`}
        onClick={close}
        className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <Avatar user={user} size={30} />
        <span className="text-sm font-medium">{user.username}</span>
      </Link>
      <button onClick={handleLogout} className="btn-ghost">
        Log out
      </button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={close} className="btn-ghost">
        Log in
      </Link>
      <Link to="/register" onClick={close} className="btn-primary">
        Sign up
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-lg font-extrabold" onClick={close}>
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          <span>
            Cine<span className="text-brand-600">List</span>
          </span>
        </Link>

        <div className="hidden flex-1 md:block md:max-w-sm">
          <SearchBar />
        </div>

        <div className="ml-auto hidden items-center gap-1 md:flex">
          {links}
          <ThemeToggle />
          {account}
        </div>

        {/* Mobile menu button */}
        <div className="ml-auto flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            className="btn-ghost px-2"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="flex flex-col gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">
          <SearchBar onDone={close} />
          {links}
          <div className="flex flex-wrap items-center gap-2 pt-2">{account}</div>
        </div>
      )}
    </header>
  );
}
