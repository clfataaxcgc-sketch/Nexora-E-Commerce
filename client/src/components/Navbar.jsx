import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircuitBoard, Heart, LogOut, Menu, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import NotificationBell from './NotificationBell';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Shop' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <CircuitBoard className="h-6 w-6 text-brand" strokeWidth={2} />
          Circuit
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-ink/70 transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && (
            <>
              <NotificationBell />
              <Link to="/wishlist" className="btn btn-ghost btn-sm btn-square" aria-label="Wishlist">
                <Heart className="h-5 w-5" />
              </Link>
              <Link to="/cart" className="btn btn-ghost btn-sm btn-square relative" aria-label="Cart">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-coral px-1 text-[10px] font-semibold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>
            </>
          )}
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="btn btn-ghost btn-sm gap-1.5 text-ink/70"
                >
                  <ShieldCheck className="h-4 w-4" /> Admin
                </Link>
              )}
              <span className="specline hidden lg:inline">{user?.email}</span>
              <button onClick={handleLogout} className="btn btn-sm btn-outline gap-1.5">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-sm bg-brand text-white hover:bg-brand-dark">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="p-2 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-line bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="py-1 text-sm font-medium text-ink/80"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <>
                <Link to="/cart" className="py-1 text-sm font-medium text-ink/80" onClick={() => setMenuOpen(false)}>
                  Cart {itemCount > 0 && `(${itemCount})`}
                </Link>
                <Link to="/wishlist" className="py-1 text-sm font-medium text-ink/80" onClick={() => setMenuOpen(false)}>
                  Wishlist
                </Link>
              </>
            )}
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="py-1 text-sm font-medium text-ink/80" onClick={() => setMenuOpen(false)}>
                    Admin dashboard
                  </Link>
                )}
                <button onClick={handleLogout} className="btn btn-outline btn-sm mt-2 w-full">
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link to="/login" className="btn btn-outline btn-sm flex-1" onClick={() => setMenuOpen(false)}>
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-sm flex-1 bg-brand text-white hover:bg-brand-dark"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
