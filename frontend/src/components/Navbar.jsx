import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/10 hover:text-white ${isActive ? 'bg-white/10 text-white' : 'text-slate-300'}`;

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    toast.success('Logged out. See you soon!');
    navigate('/');
  };

  const links = (
    <>
      <NavLink to="/browse" className={linkClass} onClick={close}>Browse</NavLink>
      {isAuthenticated && (
        <>
          <NavLink to="/my-listings" className={linkClass} onClick={close}>My Listings</NavLink>
          <NavLink to="/favorites" className={linkClass} onClick={close}>♥ Favorites</NavLink>
          <NavLink to="/chats" className={linkClass} onClick={close}>💬 Chats</NavLink>
        </>
      )}
    </>
  );

  const actions = isAuthenticated ? (
    <>
      <Link to="/sell" onClick={close} className="btn-primary px-4 py-2">+ Sell</Link>
      <span className="hidden max-w-[10rem] truncate text-sm text-slate-300 lg:block" title={user?.email}>
        Hi, {user?.name?.split(' ')[0] || 'Student'}
      </span>
      <button onClick={handleLogout} className="btn-ghost px-4 py-2">Logout</button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={close} className="btn-ghost px-4 py-2">Login</Link>
      <Link to="/register" onClick={close} className="btn-primary px-4 py-2">Register</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-charcoal-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 text-lg font-extrabold text-white shadow-glow">K</span>
          <span className="text-lg font-extrabold tracking-tight">Campus<span className="gradient-text">Kart</span></span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">{links}</nav>
        <div className="hidden items-center gap-2 md:flex">{actions}</div>

        <button
          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col">{links}</nav>
          <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>
        </div>
      )}
    </header>
  );
}
