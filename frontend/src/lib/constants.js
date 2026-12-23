export const CATEGORIES = [
  { value: 'books', label: 'Books', icon: '📚' },
  { value: 'electronics', label: 'Electronics', icon: '💻' },
  { value: 'cycles', label: 'Cycles', icon: '🚲' },
  { value: 'furniture', label: 'Furniture', icon: '🪑' },
  { value: 'notes', label: 'Notes', icon: '📝' },
  { value: 'clothing', label: 'Clothing', icon: '👕' },
  { value: 'other', label: 'Other', icon: '✨' },
];

export const CONDITIONS = [
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
];

export const categoryLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label || v || 'Other';
export const conditionLabel = (v) => CONDITIONS.find((c) => c.value === v)?.label || v || '';

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset=".5" stop-color="#4c1d95"/><stop offset="1" stop-color="#164e63"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="50%" y="52%" font-family="Arial" font-size="42" font-weight="700" fill="rgba(255,255,255,.85)" text-anchor="middle">CampusKart</text></svg>`
  );
