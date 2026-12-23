import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingsApi, getErrorMessage } from '../lib/api';
import { CATEGORIES } from '../lib/constants';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton, EmptyState, ErrorState } from '../components/States';

const LIMIT = 12;

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Sync when arriving via category chips / hero search.
  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const buildParams = (p) => {
    const params = { sort, page: p, limit: LIMIT };
    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;
    if (minPrice !== '') params.minPrice = minPrice;
    if (maxPrice !== '') params.maxPrice = maxPrice;
    return params;
  };

  // Debounced fetch on filter change (resets to page 1).
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      setError('');
      listingsApi
        .list(buildParams(1))
        .then((data) => {
          setItems(data.items || []);
          setPage(data.page || 1);
          setPages(data.pages || 1);
          setTotal(data.total ?? (data.items || []).length);
        })
        .catch((err) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, minPrice, maxPrice, sort, reloadKey]);

  const loadMore = () => {
    const next = page + 1;
    setLoadingMore(true);
    listingsApi
      .list(buildParams(next))
      .then((data) => {
        setItems((prev) => [...prev, ...(data.items || [])]);
        setPage(data.page || next);
        setPages(data.pages || pages);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoadingMore(false));
  };

  const clearFilters = () => {
    setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice(''); setSort('newest');
    setSearchParams({});
  };

  const hasFilters = search || category || minPrice || maxPrice;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">Browse <span className="gradient-text">listings</span></h1>
      <p className="mt-1 text-sm text-slate-400">{loading ? 'Searching…' : `${total} item${total === 1 ? '' : 's'} found`}</p>

      {/* Filters */}
      <div className="card mt-6 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <input className="input" placeholder="🔍 Search items…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
          </select>
          <input className="input" type="number" min="0" placeholder="Min ₹" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} aria-label="Minimum price" />
          <input className="input" type="number" min="0" placeholder="Max ₹" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price" />
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setCategory('')} className={`badge px-3 py-1.5 ${!category ? 'border-violet-500/60 bg-violet-500/20 text-violet-100' : 'hover:bg-white/10'}`}>All</button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(category === c.value ? '' : c.value)}
              className={`badge px-3 py-1.5 ${category === c.value ? 'border-violet-500/60 bg-violet-500/20 text-violet-100' : 'hover:bg-white/10'}`}
            >
              {c.icon} {c.label}
            </button>
          ))}
          {hasFilters && (
            <button onClick={clearFilters} className="ml-auto text-sm text-cyan-300 hover:text-cyan-200">Clear filters ✕</button>
          )}
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <ListingGridSkeleton count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="🔎"
            title="Nothing matches that search"
            message="Try a different keyword, category or price range — or sell the item yourself."
            actionLabel="Sell an item"
            actionTo="/sell"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
            </div>
            {page < pages && (
              <div className="mt-10 text-center">
                <button onClick={loadMore} disabled={loadingMore} className="btn-primary px-8">
                  {loadingMore ? 'Loading…' : `Load more (${items.length} of ${total})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
