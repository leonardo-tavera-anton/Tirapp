import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, X, Star } from 'lucide-react';
import type { Profile, SwipeAction } from '../types/database';
import { SwipeCard } from './SwipeCard';

interface SwipeDeckProps {
  profiles: Profile[];
  onAction: (targetProfile: Profile, action: SwipeAction) => void;
  onInspect: (profile: Profile) => void;
  onReload: () => void;
}

export function SwipeDeck({
  profiles,
  onAction,
  onInspect,
  onReload,
}: SwipeDeckProps) {
  const [exitDir, setExitDir] = useState<'left' | 'right' | 'up' | null>(null);
  const currentProfile = profiles[0];
  const nextProfile = profiles[1];

  const triggerSwipe = (dir: 'left' | 'right' | 'up') => {
    if (!currentProfile || exitDir) return;
    setExitDir(dir);

    const action: SwipeAction =
      dir === 'right' ? 'like' : dir === 'up' ? 'superlike' : 'pass';

    setTimeout(() => {
      onAction(currentProfile, action);
      setExitDir(null);
    }, 180);
  };

  if (!currentProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[500px] text-center px-6 bg-zinc-900 rounded-3xl border border-zinc-800"
      >
        <p className="text-lg font-semibold text-white">
          No hay más perfiles con estos filtros
        </p>
        <p className="text-sm text-zinc-400 mt-1">
          Prueba cambiando la ciudad, el rango de edad o actualiza el feed.
        </p>
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={onReload}
          className="mt-5 px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium transition"
        >
          Actualizar feed
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="relative w-full h-[500px]">
        <AnimatePresence>
          {nextProfile && (
            <SwipeCard
              key={nextProfile.id}
              profile={nextProfile}
              isFront={false}
              exitDirection={null}
              onSwipe={() => {}}
              onInspect={onInspect}
            />
          )}
          <SwipeCard
            key={currentProfile.id}
            profile={currentProfile}
            isFront={true}
            exitDirection={exitDir}
            onSwipe={triggerSwipe}
            onInspect={onInspect}
          />
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-6 pt-1">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          onClick={() => triggerSwipe('left')}
          aria-label="Pass"
          className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-rose-500 shadow-lg"
        >
          <X className="w-7 h-7" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          onClick={() => triggerSwipe('up')}
          aria-label="Superlike"
          className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-sky-400 shadow-lg"
        >
          <Star className="w-5 h-5" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          onClick={() => triggerSwipe('right')}
          aria-label="Like"
          className="w-14 h-14 rounded-full bg-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/30"
        >
          <Heart className="w-7 h-7 fill-current" />
        </motion.button>
      </div>
    </div>
  );
}