import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="specline">Error 404</span>
      <h1 className="mt-2 font-display text-2xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-ink/60">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link to="/" className="btn mt-6 bg-brand text-white hover:bg-brand-dark">
        Back to home
      </Link>
    </div>
  );
}
