import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page is not in our catalog.</h1>
      <p className="mt-2 text-slate-500">The link may be broken or the page may have moved.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to Discover
      </Link>
    </div>
  );
}
