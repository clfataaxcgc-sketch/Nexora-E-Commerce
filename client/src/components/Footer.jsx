import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-ink/50 sm:flex-row sm:px-6">
        <span>© {new Date().getFullYear()} Circuit. All rights reserved.</span>
        <div className="flex gap-4">
          <Link to="/products" className="hover:text-ink">
            Shop
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/orders" className="hover:text-ink">
                Orders
              </Link>
              <Link to="/addresses" className="hover:text-ink">
                Addresses
              </Link>
            </>
          ) : (
            <Link to="/login" className="hover:text-ink">
              Log in
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
