import { useEffect, useState } from 'react';
import { Send, ArrowLeft } from 'lucide-react';
import { getMatchesWithProfiles } from '../services/swipeService';
import {
  getMessages,
  sendMessage,
  subscribeToMessages,
} from '../services/chatService';
import { useAuthStore } from '../store/useAuthStore';
import type { Match, Message } from '../types/database';

export function MatchesPage() {
  const { user } = useAuthStore();
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!user) return;
    getMatchesWithProfiles(user.id).then(setMatches);
  }, [user]);

  useEffect(() => {
    if (!selectedMatch) return;

    getMessages(selectedMatch.id).then(setMessages);

    const unsubscribe = subscribeToMessages(selectedMatch.id, (newMsg) => {
      setMessages((prev) =>
        prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
      );
    });

    return unsubscribe;
  }, [selectedMatch]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedMatch || !text.trim()) return;

    const msg = await sendMessage(selectedMatch.id, user.id, text);
    setMessages((prev) =>
      prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
    );
    setText('');
  };

  if (selectedMatch) {
    return (
      <div className="max-w-md mx-auto h-screen flex flex-col bg-zinc-950 text-white pb-16">
        <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
          <button
            onClick={() => setSelectedMatch(null)}
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold">
            {selectedMatch.other_user?.name || 'Chat'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {messages.map((m) => {
            const mine = m.sender_id === user?.id;
            return (
              <div
                key={m.id}
                className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-sm ${
                  mine
                    ? 'ml-auto bg-rose-500 text-white'
                    : 'bg-zinc-800 text-zinc-100'
                }`}
              >
                {m.content}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3 border-t border-zinc-800 flex gap-2"
        >
          <input
            type="text"
            placeholder="Escribe un mensaje..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            className="p-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-24 text-white">
      <h1 className="text-xl font-bold mb-4">Tus Matches</h1>

      {matches.length === 0 ? (
        <p className="text-sm text-zinc-400">
          Aún no tienes matches. ¡Sigue deslizando en Descubrir!
        </p>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMatch(m)}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-left transition"
            >
              <img
                src={
                  m.other_user?.photos[0] ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'
                }
                alt={m.other_user?.name || 'Match'}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold text-sm">
                  {m.other_user?.name || 'Usuario'}
                </p>
                <p className="text-xs text-zinc-400">Toca para chatear</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}