import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Nav({ onSearch }) {
  const { user, logout, isStaff } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:gap-6 sm:px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display text-2xl font-semibold tracking-tight text-ink">
            Zestora <span className="text-chili"></span> premium
          </span>
        </Link>

        <div className="hidden flex-1 sm:block">
          <input
            type="search"
            placeholder="Search for dishes, e.g. paneer tikka"
            onChange={(e) => onSearch && onSearch(e.target.value)}
            className="w-full max-w-md rounded-full border border-clay-light bg-white/70 px-4 py-2 text-sm placeholder:text-clay focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/30"
          />
        </div>

        <nav className="flex items-center gap-3 ml-auto">
          {isStaff && (
            <Link
              to="/admin"
              className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-ink hover:bg-ink/5 sm:inline-block"
            >
              Kitchen admin
            </Link>
          )}

          {user && (
            <button
              onClick={() => navigate('/orders')}
              className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-ink hover:bg-ink/5 sm:inline-block"
            >
              My orders
            </button>
          )}

          <button
            onClick={() => setIsOpen(true)}
            className="relative rounded-full bg-ink p-2.5 text-cream transition hover:bg-ink/90"
            aria-label="Open cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-chili px-1 text-[11px] font-semibold text-white">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm text-clay">Hi, {user.username}</span>
              <button
                onClick={logout}
                className="rounded-full border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink hover:bg-ink/5"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-saffron px-4 py-1.5 text-sm font-semibold text-ink hover:bg-saffron-dark"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
