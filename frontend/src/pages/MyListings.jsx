import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listingsApi, getErrorMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton, EmptyState, ErrorState } from '../components/States';

export default function MyListings() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    listingsApi
      .mine()
      .then((data) => setItems(data.items || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggleStatus = async (listing) => {
    const next = listing.status === 'sold' ? 'available' : 'sold';
    setBusyId(listing.id);
    try {
      await listingsApi.setStatus(listing.id, next);
      setItems((prev) => prev.map((l) => (l.id === listing.id ? { ...l, status: next } : l)));
      toast.success(next === 'sold' ? 'Marked as sold 🎉' : 'Marked as available again');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setBusyId(listing.id);
    try {
      await listingsApi.remove(listing.id);
      setItems((prev) => prev.filter((l) => l.id !== listing.id));
      toast.success('Listing deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">My <span className="gradient-text">listings</span></h1>
          <p className="mt-1 text-sm text-slate-400">Edit, mark sold, or remove your items.</p>
        </div>
        <Link to="/sell" className="btn-primary">+ Sell an item</Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <ListingGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="📦"
            title="You haven't listed anything yet"
            message="That old textbook, cycle or gadget could be exactly what a classmate needs."
            actionLabel="Sell your first item"
            actionTo="/sell"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                action={
                  <div className="flex flex-wrap gap-2">
                    <Link to={`/sell/${listing.id}`} className="btn-ghost flex-1 px-3 py-2 text-xs">✏️ Edit</Link>
                    <button
                      onClick={() => toggleStatus(listing)}
                      disabled={busyId === listing.id}
                      className="btn-ghost flex-1 px-3 py-2 text-xs"
                    >
                      {listing.status === 'sold' ? 'Mark available' : 'Mark sold'}
                    </button>
                    <button
                      onClick={() => remove(listing)}
                      disabled={busyId === listing.id}
                      className="btn-danger px-3 py-2 text-xs"
                      aria-label={`Delete ${listing.title}`}
                    >
                      🗑
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
