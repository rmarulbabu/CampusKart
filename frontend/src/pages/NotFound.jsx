import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="text-7xl font-extrabold gradient-text">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page wandered off campus</h1>
      <p className="mt-2 text-sm text-slate-400">The page you're looking for doesn't exist or may have been sold already.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/browse" className="btn-ghost">Browse listings</Link>
      </div>
    </div>
  );
}
