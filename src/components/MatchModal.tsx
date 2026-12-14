import type { Profile } from '../types/database';

interface MatchModalProps {
  matchedUser: Profile | null;
  onClose: () => void;
  onGoToChat: () => void;
}

export function MatchModal({
  matchedUser,
  onClose,
  onGoToChat,
}: MatchModalProps) {
  if (!matchedUser) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-sm w-full p-6 text-center text-white">
        <p className="text-xs uppercase tracking-widest text-rose-400 font-bold">
          Tirapp Match
        </p>
        <h3 className="text-3xl font-extrabold mt-1">¡Es un Match!</h3>
        <p className="text-sm text-zinc-300 mt-2">
          Tú y <span className="font-semibold text-white">{matchedUser.name}</span> se gustaron mutuamente.
        </p>

        <img
          src={
            matchedUser.photos[0] ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80'
          }
          alt={matchedUser.name}
          className="w-28 h-28 rounded-full object-cover mx-auto my-5 border-2 border-rose-500"
        />

        <div className="flex flex-col gap-2.5">
          <button
            onClick={onGoToChat}
            className="w-full py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 font-semibold transition"
          >
            Enviar mensaje
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-sm text-zinc-300 transition"
          >
            Seguir descubriendo
          </button>
        </div>
      </div>
    </div>
  );
}