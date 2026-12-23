import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campuskart_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Extract a human-readable message from {message} or {error:{message}} shapes. */
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (typeof data?.message === 'string' && data.message) return data.message;
  if (typeof data?.error?.message === 'string' && data.error.message) return data.error.message;
  if (typeof data?.error === 'string' && data.error) return data.error;
  if (err?.code === 'ERR_NETWORK' || !err?.response) {
    return 'Could not reach the server. Is the backend running?';
  }
  return err?.message || fallback;
}

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const listingsApi = {
  list: (params) => api.get('/listings', { params }).then((r) => r.data),
  get: (id) => api.get(`/listings/${id}`).then((r) => r.data),
  create: (payload) => api.post('/listings', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/listings/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/listings/${id}`).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/listings/${id}/status`, { status }).then((r) => r.data),
  mine: () => api.get('/listings/mine').then((r) => r.data),
};

export const favoritesApi = {
  list: () => api.get('/favorites').then((r) => r.data),
  toggle: (listingId) => api.post(`/favorites/${listingId}`).then((r) => r.data),
};

export const chatsApi = {
  list: () => api.get('/chats').then((r) => r.data),
  create: (payload) => api.post('/chats', payload).then((r) => r.data),
  messages: (id) => api.get(`/chats/${id}/messages`).then((r) => r.data),
  send: (id, text) => api.post(`/chats/${id}/messages`, { text }).then((r) => r.data),
};

export default api;
