import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listingsApi, getErrorMessage } from '../lib/api';
import { CATEGORIES } from '../lib/constants';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton, EmptyState, ErrorState } from '../components/States';

const STEPS = [
  { icon: '🔍', title: 'Find it on campus', text: 'Search books, cycles, gadgets and more listed by students in your own college.' },
  { icon: '💬', title: 'Chat with the seller', text: 'Ask questions, negotiate the price and fix a spot to meet — all inside CampusKart.' },
  { icon: '🤝', title: 'Meet & exchange', text: 'Meet in a public place on campus, check the item, pay directly. No shipping, no fees.' },
];

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    setError('');
    listingsApi
      .list({ sort: 'newest', page: 1, limit: 8 })
      .then((data) => setItems(data.items || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/browse?search=${encodeURIComponent(query.trim())}` : '/browse');
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_300px_at_50%_0%,rgba(139,92,246,.35),transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="badge border-violet-500/40 bg-violet-500/10 text-violet-200">🎓 Built for college students</span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Buy &amp; sell on campus, <span className="gradient-text">student to student.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-400 sm:text-lg">
            Textbooks, cycles, laptops, hostel furniture — find great deals from seniors and classmates, or turn your unused stuff into cash.
          </p>

          <form onSubmit={onSearch} className="mx-auto mt-8 flex max-w-xl gap-2">
            <input
              className="input py-3"
              placeholder="Search for books, cycles, headphones…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search listings"
            />
            <button type="submit" className="btn-primary shrink-0 px-6">Search</button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/browse" className="btn-ghost">Browse all listings</Link>
            <Link to="/sell" className="btn-primary">+ Sell an item</Link>
          </div>

          {/* Category chips */}
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {CATEGORIES.map((c) => (
              <Link
                key={c.value}
                to={`/browse?category=${c.value}`}
                className="card flex items-center gap-2 px-5 py-3 text-sm font-medium transition hover:-translate-y-0.5 hover:border-cyan-400/50 hover:shadow-glow"
              >
                <span className="text-xl">{c.icon}</span> {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Latest on campus</h2>
            <p className="mt-1 text-sm text-slate-400">Fresh listings from students near you.</p>
          </div>
          <Link to="/browse" className="shrink-0 text-sm font-medium text-cyan-300 hover:text-cyan-200">View all →</Link>
        </div>

        {loading ? (
          <ListingGridSkeleton count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="🌱"
            title="No listings yet"
            message="Be the first to list something — that textbook from last semester is worth money to a junior."
            actionLabel="Sell the first item"
            actionTo="/sell"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">How CampusKart works</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="card relative p-6">
              <span className="absolute right-5 top-4 text-4xl font-extrabold text-white/5">0{i + 1}</span>
              <div className="text-4xl">{step.icon}</div>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.text}</p>
            </div>
          ))}
        </div>
        <div className="card mt-10 flex flex-col items-center gap-4 bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-cyan-500/20 px-6 py-10 text-center">
          <h3 className="text-2xl font-bold">Got something lying around your hostel room?</h3>
          <p className="max-w-xl text-sm text-slate-300">List it in under a minute and let a fellow student give it a second life.</p>
          <Link to="/sell" className="btn-primary px-8 py-3">Start selling</Link>
        </div>
      </section>
    </div>
  );
}
