import { useEffect, useState } from 'react';
import { favoritesApi, getErrorMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton, EmptyState, ErrorState } from '../components/States';

export default function Favorites() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    favoritesApi
      .list()
      .then((data) => setItems(data.items || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const unfavorite = async (listing) => {
    setBusyId(listing.id);
    try {
      await favoritesApi.toggle(listing.id);
      setItems((prev) => prev.filter((l) => l.id !== listing.id));
      toast.success('Removed from favorites');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">My <span className="gradient-text">favorites</span> ♥</h1>
      <p className="mt-1 text-sm text-slate-400">Items you've saved for later.</p>

      <div className="mt-8">
        {loading ? (
          <ListingGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="♡"
            title="No favorites yet"
            message="Tap the heart on any listing and it will show up here."
            actionLabel="Browse listings"
            actionTo="/browse"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                action={
                  <button
                    onClick={() => unfavorite(listing)}
                    disabled={busyId === listing.id}
                    className="btn-danger w-full py-2 text-xs"
                  >
                    ♥ Remove from favorites
                  </button>
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
