import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Sparkles } from 'lucide-react';
import { getMatchesWithProfiles } from '../services/swipeService';
import {
  getMessages,
  sendMessage,
  subscribeToMessages,
} from '../services/chatService';
import { useAuthStore } from '../store/useAuthStore';
import type { Match, Message } from '../types/database';

function formatMessageTime(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MatchesPage() {
  const { user } = useAuthStore();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoadingMatches(true);
    getMatchesWithProfiles(user.id)
      .then(setMatches)
      .finally(() => setLoadingMatches(false));
  }, [user]);

  useEffect(() => {
    if (!selectedMatch) return;
    setLoadingMessages(true);
    getMessages(selectedMatch.id)
      .then(setMessages)
      .finally(() => setLoadingMessages(false));

    const unsubscribe = subscribeToMessages(selectedMatch.id, (newMsg) => {
      setMessages((prev) =>
        prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
      );
    });

    return unsubscribe;
  }, [selectedMatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedMatch || !text.trim() || sending) return;

    const contentToSend = text.trim();
    setText('');
    setSending(true);

    try {
      const msg = await sendMessage(selectedMatch.id, user.id, contentToSend);
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
    } finally {
      setSending(false);
    }
  };

  if (selectedMatch) {
    const otherAvatar =
      selectedMatch.other_user?.photos[0] ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80';

    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="max-w-md mx-auto h-screen flex flex-col bg-zinc-950 text-white pb-16"
      >
        {/* Cabecera del chat */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur-md sticky top-0 z-10">
          <button
            type="button"
            onClick={() => setSelectedMatch(null)}
            className="p-1.5 -ml-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <img
            src={otherAvatar}
            alt={selectedMatch.other_user?.name || 'Match'}
            className="w-10 h-10 rounded-full object-cover border border-zinc-700"
          />

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm truncate">
              {selectedMatch.other_user?.name || 'Usuario'}
            </p>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Conectados en Tirapp
            </p>
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {loadingMessages ? (
            <div className="text-center text-xs text-zinc-500 py-8">
              Cargando conversación...
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-10 px-4 bg-zinc-900/50 border border-zinc-800/70 rounded-2xl">
              <Sparkles className="w-6 h-6 text-rose-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-zinc-200">
                ¡Hicieron match!
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Rompe el hielo enviando el primer mensaje a{' '}
                {selectedMatch.other_user?.name || 'tu match'}.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const mine = m.sender_id === user?.id;
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.18 }}
                    className={`flex flex-col ${
                      mine ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-snug ${
                        mine
                          ? 'bg-rose-500 text-white rounded-br-xs shadow-md shadow-rose-500/15'
                          : 'bg-zinc-800 text-zinc-100 rounded-bl-xs border border-zinc-700/60'
                      }`}
                    >
                      {m.content}
                    </div>
                    <span className="text-[10px] text-zinc-500 mt-1 px-1">
                      {formatMessageTime(m.created_at)}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input de envío */}
        <form
          onSubmit={handleSend}
          className="px-3 py-2.5 border-t border-zinc-800/80 bg-zinc-950 flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Escribe un mensaje..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-500 transition"
          />
          <motion.button
            type="submit"
            disabled={!text.trim() || sending}
            whileTap={{ scale: 0.9 }}
            className="p-2.5 rounded-full bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white transition shrink-0"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-md mx-auto p-4 pb-24 text-white"
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold tracking-tight">Tus Matches</h1>
        <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
          {matches.length} {matches.length === 1 ? 'match' : 'matches'}
        </span>
      </div>

      {loadingMatches ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-18 rounded-2xl bg-zinc-900/70 border border-zinc-800/60 animate-pulse"
            />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800 p-8 text-center mt-6">
          <p className="text-sm font-semibold text-zinc-200">
            Aún no tienes matches
          </p>
          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
            Desliza a la derecha en Descubrir cuando te guste alguien para
            empezar a chatear aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {matches.map((m) => (
            <motion.button
              key={m.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedMatch(m)}
              className="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-zinc-900/90 border border-zinc-800 hover:border-rose-500/40 text-left transition"
            >
              <div className="relative shrink-0">
                <img
                  src={
                    m.other_user?.photos[0] ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'
                  }
                  alt={m.other_user?.name || 'Match'}
                  className="w-13 h-13 rounded-full object-cover border border-zinc-700"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-zinc-900" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm truncate">
                  {m.other_user?.name || 'Usuario'}
                </p>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {m.other_user?.bio || 'Toca para abrir el chat'}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}