import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { listingsApi, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CONDITIONS, PLACEHOLDER_IMAGE } from '../lib/constants';
import { Spinner } from '../components/States';

export default function Sell() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'books', condition: 'good',
    college: user?.college || '', location: '',
  });
  const [images, setImages] = useState(['']);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    listingsApi
      .get(id)
      .then((data) => {
        const l = data.listing || data;
        setForm({
          title: l.title || '', description: l.description || '', price: l.price ?? '',
          category: l.category || 'other', condition: l.condition || 'good',
          college: l.college || '', location: l.location || '',
        });
        setImages(l.images?.length ? l.images : ['']);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Could not load listing.')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.title.trim() || form.title.trim().length < 3) e.title = 'Title must be at least 3 characters.';
    if (!form.description.trim() || form.description.trim().length < 10) e.description = 'Description must be at least 10 characters.';
    const price = Number(form.price);
    if (form.price === '' || Number.isNaN(price) || price < 0) e.price = 'Enter a valid price (0 or more).';
    if (!form.category) e.category = 'Pick a category.';
    if (!form.condition) e.condition = 'Pick a condition.';
    images.filter(Boolean).forEach((url) => {
      try { new URL(url); } catch { e.images = 'One of the image URLs is not a valid URL.'; }
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      condition: form.condition,
      college: form.college.trim() || undefined,
      location: form.location.trim() || undefined,
      images: images.map((u) => u.trim()).filter(Boolean),
    };
    try {
      const data = isEdit ? await listingsApi.update(id, payload) : await listingsApi.create(payload);
      const listing = data.listing || data;
      toast.success(isEdit ? 'Listing updated!' : 'Your listing is live! 🎉');
      navigate(listing?.id ? `/listings/${listing.id}` : '/my-listings');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading listing…" />;

  const fieldError = (name) => errors[name] && <p className="mt-1 text-sm text-red-400">{errors[name]}</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">{isEdit ? 'Edit' : 'Sell'} <span className="gradient-text">{isEdit ? 'listing' : 'an item'}</span></h1>
      <p className="mt-1 text-sm text-slate-400">
        {isEdit ? 'Update the details below and save.' : 'Fill this in and your item goes live for students on campus.'}
      </p>

      <form onSubmit={onSubmit} className="card mt-6 space-y-5 p-6" noValidate>
        <div>
          <label className="label" htmlFor="title">Title *</label>
          <input id="title" className="input" placeholder="e.g. Engineering Mathematics textbook, 3rd sem" value={form.title} onChange={set('title')} />
          {fieldError('title')}
        </div>

        <div>
          <label className="label" htmlFor="description">Description *</label>
          <textarea id="description" className="input min-h-[120px]" placeholder="Condition, how old it is, why you're selling, anything a buyer should know…" value={form.description} onChange={set('description')} />
          {fieldError('description')}
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="price">Price (₹) *</label>
            <input id="price" className="input" type="number" min="0" step="any" placeholder="500" value={form.price} onChange={set('price')} />
            {fieldError('price')}
          </div>
          <div>
            <label className="label" htmlFor="category">Category *</label>
            <select id="category" className="input" value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
            </select>
            {fieldError('category')}
          </div>
          <div>
            <label className="label" htmlFor="condition">Condition *</label>
            <select id="condition" className="input" value={form.condition} onChange={set('condition')}>
              {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            {fieldError('condition')}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="college">College</label>
            <input id="college" className="input" placeholder="Your college" value={form.college} onChange={set('college')} />
          </div>
          <div>
            <label className="label" htmlFor="location">Location / meetup spot</label>
            <input id="location" className="input" placeholder="e.g. Main gate, Hostel B" value={form.location} onChange={set('location')} />
          </div>
        </div>

        <div>
          <label className="label">Image URLs</label>
          <div className="space-y-3">
            {images.map((url, i) => (
              <div key={i} className="flex items-center gap-3">
                <img
                  src={url || PLACEHOLDER_IMAGE}
                  alt=""
                  onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                  className="h-12 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
                />
                <input
                  className="input"
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={url}
                  onChange={(e) => setImages((prev) => prev.map((u, j) => (j === i ? e.target.value : u)))}
                  aria-label={`Image URL ${i + 1}`}
                />
                {images.length > 1 && (
                  <button type="button" className="btn-danger shrink-0 px-3" onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} aria-label="Remove image">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          {fieldError('images')}
          <button type="button" className="btn-ghost mt-3" onClick={() => setImages((prev) => [...prev, ''])}>
            + Add another image
          </button>
          <p className="mt-2 text-xs text-slate-500">Paste direct links to photos of your item. The first image is the cover.</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" disabled={submitting} className="btn-primary px-8 py-3">
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Publish listing'}
          </button>
          <button type="button" className="btn-ghost px-6 py-3" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
