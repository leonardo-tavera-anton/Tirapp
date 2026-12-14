import { Heart, X, Star } from 'lucide-react';
import type { Profile, SwipeAction } from '../types/database';
import { SwipeCard } from './SwipeCard';

interface SwipeDeckProps {
  profiles: Profile[];
  onAction: (targetProfile: Profile, action: SwipeAction) => void;
  onReload: () => void;
}

export function SwipeDeck({ profiles, onAction, onReload }: SwipeDeckProps) {
  const currentProfile = profiles[0];
  const nextProfile = profiles[1];

  const handleCardSwipe = (dir: 'left' | 'right' | 'up') => {
    if (!currentProfile) return;
    if (dir === 'right') onAction(currentProfile, 'like');
    else if (dir === 'up') onAction(currentProfile, 'superlike');
    else onAction(currentProfile, 'pass');
  };

  if (!currentProfile) {
    return (
      <div className="flex flex-col items-center justify-center h-[460px] text-center px-6 bg-zinc-900 rounded-3xl border border-zinc-800">
        <p className="text-lg font-semibold text-white">
          No hay más perfiles cerca por ahora
        </p>
        <p className="text-sm text-zinc-400 mt-1">
          Vuelve a intentar o ajusta tus filtros en tu perfil.
        </p>
        <button
          onClick={onReload}
          className="mt-5 px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium transition"
        >
          Actualizar feed
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full max-w-sm h-[450px]">
        {nextProfile && (
          <SwipeCard
            key={nextProfile.id}
            profile={nextProfile}
            isFront={false}
            onSwipe={() => {}}
          />
        )}
        <SwipeCard
          key={currentProfile.id}
          profile={currentProfile}
          isFront={true}
          onSwipe={handleCardSwipe}
        />
      </div>

      <div className="flex items-center gap-5">
        <button
          onClick={() => onAction(currentProfile, 'pass')}
          aria-label="Pass"
          className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-rose-500 hover:scale-105 transition"
        >
          <X className="w-7 h-7" />
        </button>
        <button
          onClick={() => onAction(currentProfile, 'superlike')}
          aria-label="Superlike"
          className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-sky-400 hover:scale-105 transition"
        >
          <Star className="w-5 h-5" />
        </button>
        <button
          onClick={() => onAction(currentProfile, 'like')}
          aria-label="Like"
          className="w-14 h-14 rounded-full bg-rose-500 flex items-center justify-center text-white hover:bg-rose-600 hover:scale-105 transition"
        >
          <Heart className="w-7 h-7 fill-current" />
        </button>
      </div>
    </div>
  );
}