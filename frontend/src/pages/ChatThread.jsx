import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chatsApi, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatTime } from '../lib/format';
import { PLACEHOLDER_IMAGE } from '../lib/constants';
import { Spinner, ErrorState } from '../components/States';

export default function ChatThread() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [chat, setChat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const firstLoadRef = useRef(true);

  const fetchMessages = useCallback(async (isInitial = false) => {
    try {
      const data = await chatsApi.messages(id);
      setMessages(data.items || []);
      if (data.chat) setChat(data.chat);
      setError('');
    } catch (err) {
      if (isInitial) setError(getErrorMessage(err, 'Could not load this chat.'));
    } finally {
      if (isInitial) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    firstLoadRef.current = true;
    fetchMessages(true);
    const interval = setInterval(() => fetchMessages(false), 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  // Auto-scroll when new messages arrive.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: firstLoadRef.current ? 'auto' : 'smooth' });
    if (messages.length) firstLoadRef.current = false;
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const data = await chatsApi.send(id, trimmed);
      const message = data.message || data;
      setText('');
      if (message?.id) {
        setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
      } else {
        await fetchMessages(false);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Spinner label="Loading chat…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState message={error} onRetry={() => { setLoading(true); fetchMessages(true); }} />
        <p className="mt-4 text-center"><Link to="/chats" className="text-cyan-300 hover:text-cyan-200">← All chats</Link></p>
      </div>
    );
  }

  const otherName = chat?.otherUser?.name || 'Student';
  const listing = chat?.listing;

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-8 sm:px-6">
      <Link to="/chats" className="text-sm text-cyan-300 hover:text-cyan-200">← All chats</Link>

      <div className="card mt-4 flex items-center gap-4 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 font-bold text-white">
          {otherName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{otherName}</p>
          {listing?.title && <p className="truncate text-sm text-slate-400">About: {listing.title}</p>}
        </div>
        {listing?.id && (
          <Link to={`/listings/${listing.id}`} className="flex shrink-0 items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200">
            <img
              src={listing.images?.[0] || PLACEHOLDER_IMAGE}
              alt=""
              onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
              className="hidden h-10 w-12 rounded-lg border border-white/10 object-cover sm:block"
            />
            View item
          </Link>
        )}
      </div>

      <div className="card mt-4 flex max-h-[55vh] min-h-[320px] flex-col gap-3 overflow-y-auto p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center text-slate-400">
            <div className="text-4xl">👋</div>
            <p className="mt-3 text-sm">No messages yet. Say hello and ask about the item!</p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = String(m.sender?.id) === String(user?.id);
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    mine
                      ? 'rounded-br-md bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-600 text-white'
                      : 'rounded-bl-md border border-white/10 bg-white/5 text-slate-100'
                  }`}
                >
                  {!mine && m.sender?.name && <p className="mb-0.5 text-xs font-semibold text-cyan-300">{m.sender.name}</p>}
                  <p className="whitespace-pre-line break-words">{m.text}</p>
                  {m.created_at && (
                    <p className={`mt-1 text-right text-[11px] ${mine ? 'text-white/70' : 'text-slate-500'}`}>{formatTime(m.created_at)}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="mt-4 flex gap-2">
        <input
          className="input py-3"
          placeholder={`Message ${otherName}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message"
          autoFocus
        />
        <button type="submit" disabled={sending || !text.trim()} className="btn-primary shrink-0 px-6">
          {sending ? 'Sending…' : 'Send ➤'}
        </button>
      </form>
      <p className="mt-2 text-xs text-slate-500">Messages refresh automatically every few seconds.</p>
    </div>
  );
}
