import { Link } from 'react-router-dom';
import { formatINR, timeAgo } from '../lib/format';
import { categoryLabel, conditionLabel, PLACEHOLDER_IMAGE } from '../lib/constants';

export default function ListingCard({ listing, action }) {
  if (!listing) return null;
  const image = listing.images?.[0] || PLACEHOLDER_IMAGE;
  const sold = listing.status === 'sold';

  return (
    <div className="card group relative overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-glow">
      <Link to={`/listings/${listing.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-charcoal-800">
          <img
            src={image}
            alt={listing.title}
            loading="lazy"
            onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${sold ? 'grayscale' : ''}`}
          />
          <span className="badge absolute left-3 top-3 bg-black/60 backdrop-blur">{categoryLabel(listing.category)}</span>
          {sold && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="rotate-[-8deg] rounded-lg border-2 border-red-400 px-4 py-1 text-lg font-extrabold uppercase tracking-widest text-red-300">
                Sold
              </span>
            </div>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-2 min-h-[2.5rem] font-semibold leading-snug text-slate-100">{listing.title}</h3>
            <span className="shrink-0 text-lg font-bold gradient-text">{formatINR(listing.price)}</span>
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-slate-400">{listing.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            {listing.condition && <span className="badge">{conditionLabel(listing.condition)}</span>}
            {(listing.location || listing.college) && <span>📍 {listing.location || listing.college}</span>}
            {listing.created_at && <span className="ml-auto">{timeAgo(listing.created_at)}</span>}
          </div>
        </div>
      </Link>
      {action && <div className="border-t border-white/10 px-4 py-3">{action}</div>}
    </div>
  );
}
