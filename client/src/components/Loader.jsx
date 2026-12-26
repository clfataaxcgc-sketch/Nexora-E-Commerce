/**
 * Reusable loading spinner. Pass fullScreen for route-level loading
 * states (e.g. while auth bootstraps).
 */
export default function Loader({ fullScreen = false, label = 'Loading' }) {
  const wrapperClass = fullScreen
    ? 'flex min-h-screen items-center justify-center bg-surface'
    : 'flex items-center justify-center py-16';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-md text-brand" />
        <span className="specline">{label}</span>
      </div>
    </div>
  );
}
