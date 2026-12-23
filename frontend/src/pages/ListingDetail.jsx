import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { listingsApi, favoritesApi, chatsApi, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR, formatDate } from '../lib/format';
import { categoryLabel, conditionLabel, PLACEHOLDER_IMAGE } from '../lib/constants';
import { Spinner, ErrorState } from '../components/States';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [favorited, setFavorited] = useState(false);
  const [favBusy, setFavBusy] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    listingsApi
      .get(id)
      .then((data) => {
        setListing(data.listing || data);
        setActiveImage(0);
      })
      .catch((err) => setError(getErrorMessage(err, 'Listing not found.')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  // Reflect favorite state if logged in.
  useEffect(() => {
    if (!isAuthenticated) return;
    favoritesApi
      .list()
      .then((data) => setFavorited((data.items || []).some((item) => String(item.id) === String(id))))
      .catch(() => {});
  }, [id, isAuthenticated]);

  if (loading) return <Spinner label="Loading listing…" />;
  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState message={error || 'Listing not found.'} onRetry={load} />
        <p className="mt-4 text-center"><Link to="/browse" className="text-cyan-300 hover:text-cyan-200">← Back to browse</Link></p>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : [PLACEHOLDER_IMAGE];
  const sold = listing.status === 'sold';
  const isOwn = isAuthenticated && listing.seller && String(listing.seller.id) === String(user?.id);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/listings/${id}` } });
      return;
    }
    setFavBusy(true);
    try {
      const data = await favoritesApi.toggle(id);
      setFavorited(Boolean(data.favorited));
      toast.success(data.favorited ? 'Added to favorites ♥' : 'Removed from favorites');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setFavBusy(false);
    }
  };

  const chatWithSeller = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/listings/${id}` } });
      return;
    }
    setChatBusy(true);
    try {
      const data = await chatsApi.create({ listingId: listing.id });
      const chatId = data.chat?.id || data.id;
      if (chatId) navigate(`/chats/${chatId}`);
      else navigate('/chats');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setChatBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link to="/browse" className="text-sm text-cyan-300 hover:text-cyan-200">← Back to browse</Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card relative overflow-hidden">
            <img
              src={images[activeImage]}
              alt={listing.title}
              onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
              className={`aspect-[4/3] w-full object-cover ${sold ? 'grayscale' : ''}`}
            />
            {sold && (
              <span className="absolute left-4 top-4 rotate-[-6deg] rounded-lg border-2 border-red-400 bg-black/60 px-4 py-1 text-lg font-extrabold uppercase tracking-widest text-red-300">
                Sold
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${i === activeImage ? 'border-violet-500' : 'border-white/10 opacity-70 hover:opacity-100'}`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={src} alt="" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} className="h-20 w-24 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="badge border-blue-500/40 bg-blue-500/10 text-blue-200">{categoryLabel(listing.category)}</span>
            {listing.condition && <span className="badge border-cyan-500/40 bg-cyan-500/10 text-cyan-200">{conditionLabel(listing.condition)}</span>}
            <span className={`badge ${sold ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'}`}>
              {sold ? 'Sold' : 'Available'}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{listing.title}</h1>
          <p className="mt-3 text-4xl font-extrabold gradient-text">{formatINR(listing.price)}</p>

          <div className="mt-4 space-y-1.5 text-sm text-slate-400">
            {(listing.location || listing.college) && <p>📍 {listing.location || listing.college}{listing.location && listing.college ? ` · ${listing.college}` : ''}</p>}
            {listing.created_at && <p>🕒 Listed on {formatDate(listing.created_at)}</p>}
          </div>

          <div className="card mt-6 p-5">
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {listing.description || 'No description provided.'}
            </p>
          </div>

          {/* Seller card */}
          {listing.seller && (
            <div className="card mt-5 flex items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 text-lg font-bold text-white">
                {(listing.seller.name || '?').charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{listing.seller.name}</p>
                <p className="truncate text-sm text-slate-400">
                  {[listing.seller.college, listing.seller.email].filter(Boolean).join(' · ') || 'CampusKart student'}
                </p>
              </div>
              {isOwn && <span className="badge ml-auto shrink-0 border-violet-500/40 bg-violet-500/10 text-violet-200">Your listing</span>}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {isOwn ? (
              <>
                <Link to={`/sell/${listing.id}`} className="btn-primary px-6">✏️ Edit listing</Link>
                <Link to="/my-listings" className="btn-ghost">My listings</Link>
              </>
            ) : (
              <button onClick={chatWithSeller} disabled={chatBusy || sold} className="btn-primary px-6">
                {sold ? 'This item is sold' : chatBusy ? 'Opening chat…' : '💬 Chat with seller'}
              </button>
            )}
            <button
              onClick={toggleFavorite}
              disabled={favBusy}
              className={`btn-ghost px-5 ${favorited ? 'border-red-500/50 bg-red-500/10 text-red-300' : ''}`}
              aria-pressed={favorited}
            >
              {favorited ? '♥ Favorited' : '♡ Favorite'}
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-500">Safety tip: meet in a public place on campus and inspect the item before paying.</p>
        </div>
      </div>
    </div>
  );
}
