import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { chatsApi, getErrorMessage } from '../lib/api';
import { timeAgo } from '../lib/format';
import { PLACEHOLDER_IMAGE } from '../lib/constants';
import { Spinner, EmptyState, ErrorState } from '../components/States';

export default function Chats() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    chatsApi
      .list()
      .then((data) => setItems(data.items || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const lastText = (chat) => {
    if (!chat.lastMessage) return 'Say hello 👋';
    return typeof chat.lastMessage === 'string' ? chat.lastMessage : chat.lastMessage.text || 'Say hello 👋';
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">My <span className="gradient-text">chats</span></h1>
      <p className="mt-1 text-sm text-slate-400">Conversations with buyers and sellers.</p>

      <div className="mt-8">
        {loading ? (
          <Spinner label="Loading chats…" />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="💬"
            title="No chats yet"
            message="Find something you like and tap “Chat with seller” to start a conversation."
            actionLabel="Browse listings"
            actionTo="/browse"
          />
        ) : (
          <div className="space-y-3">
            {items.map((chat) => (
              <Link key={chat.id} to={`/chats/${chat.id}`} className="card flex items-center gap-4 p-4 transition hover:border-violet-500/40">
                <img
                  src={chat.listing?.images?.[0] || PLACEHOLDER_IMAGE}
                  alt=""
                  onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                  className="h-14 w-16 shrink-0 rounded-xl border border-white/10 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {chat.otherUser?.name || 'Student'}
                    {chat.listing?.title && <span className="font-normal text-slate-400"> · {chat.listing.title}</span>}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-slate-400">{lastText(chat)}</p>
                </div>
                {chat.updated_at && <span className="shrink-0 text-xs text-slate-500">{timeAgo(chat.updated_at)}</span>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
