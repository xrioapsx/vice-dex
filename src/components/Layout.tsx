import { useState, type FormEvent } from 'react';
import { Account } from './Account';
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { isInstalled } from '../lib/install';

export function Layout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const nav = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-medium transition sm:px-3 ${isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'}`;

  return (
    <div className="min-h-screen">
      {/* pt-safe: in the home-screen app the page runs under the iPhone status bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-night-950/80 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Link to="/" className="font-display text-2xl tracking-wide">
            <span className="neon-text">VICE</span><span className="text-white">DEX</span>
          </Link>
          <nav className="flex gap-1">
            <NavLink to="/" end className={nav}>
              Home
            </NavLink>
            <NavLink to="/checklist" className={nav}>
              Checklist
            </NavLink>
            <NavLink to="/map" className={nav}>
              Map
            </NavLink>
            <NavLink to="/endings" className={nav}>
              Endings
            </NavLink>
            {!isInstalled() && (
              <NavLink to="/install" className={nav}>
                📲 Install
              </NavLink>
            )}
          </nav>
          <form onSubmit={submit} className="order-last w-full sm:order-none sm:ml-auto sm:w-72">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              placeholder="Search tips, items, places…"
              aria-label="Search tips"
              className="w-full rounded-xl border border-white/10 bg-night-900 px-3 py-2 text-sm placeholder:text-zinc-500 focus:border-neon-pink/60 focus:outline-none"
            />
          </form>
          <div className="ml-auto sm:ml-0">
            <Account />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 text-xs text-zinc-500">
        Unofficial fan guide. Tips are summarised in our own words — all credit to the creators linked on each tip. Not affiliated with Rockstar Games.
      </footer>
    </div>
  );
}
