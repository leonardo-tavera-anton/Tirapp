import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { Profile } from '../types/database';

interface SwipeCardProps {
  profile: Profile;
  isFront: boolean;
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
}

function getAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function SwipeCard({ profile, isFront, onSwipe }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-14, 14]);
  const likeOpacity = useTransform(x, [30, 130], [0, 1]);
  const nopeOpacity = useTransform(x, [-130, -30], [1, 0]);

  const handleDragEnd = (
    _: unknown,
    info: { offset: { x: number; y: number } }
  ) => {
    if (info.offset.y < -110 && Math.abs(info.offset.x) < 90) {
      onSwipe('up');
    } else if (info.offset.x > 110) {
      onSwipe('right');
    } else if (info.offset.x < -110) {
      onSwipe('left');
    }
  };

  const mainPhoto =
    profile.photos[0] ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80';

  return (
    <motion.div
      style={{
        x: isFront ? x : 0,
        y: isFront ? y : 0,
        rotate: isFront ? rotate : 0,
        zIndex: isFront ? 10 : 5,
        scale: isFront ? 1 : 0.96,
      }}
      drag={isFront ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.6}
      onDragEnd={isFront ? handleDragEnd : undefined}
      whileTap={{ cursor: 'grabbing' }}
      className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl bg-zinc-900 border border-zinc-800 select-none cursor-grab"
    >
      <img
        src={mainPhoto}
        alt={profile.name}
        className="w-full h-full object-cover pointer-events-none"
      />

      {isFront && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-6 left-6 px-4 py-1.5 border-2 border-emerald-400 text-emerald-400 font-extrabold text-xl rounded-lg -rotate-12 bg-black/40"
          >
            LIKE
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-6 right-6 px-4 py-1.5 border-2 border-rose-500 text-rose-500 font-extrabold text-xl rounded-lg rotate-12 bg-black/40"
          >
            PASS
          </motion.div>
        </>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6 pt-16 text-white">
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-bold">{profile.name}</h2>
          <span className="text-xl text-zinc-300">{getAge(profile.birth_date)}</span>
        </div>
        {profile.city && (
          <p className="text-sm text-zinc-300 mt-0.5">{profile.city}</p>
        )}
        {profile.bio && (
          <p className="text-sm text-zinc-200 mt-2 line-clamp-2">{profile.bio}</p>
        )}
      </div>
    </motion.div>
  );
}