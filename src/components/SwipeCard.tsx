import { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { BadgeCheck, Eye, MapPin } from 'lucide-react';
import type { Profile } from '../types/database';

interface SwipeCardProps {
  profile: Profile;
  isFront: boolean;
  exitDirection: 'left' | 'right' | 'up' | null;
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
  onInspect: (profile: Profile) => void;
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

export function SwipeCard({
  profile,
  isFront,
  exitDirection,
  onSwipe,
  onInspect,
}: SwipeCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [dragged, setDragged] = useState(false);

  const photos =
    profile.photos && profile.photos.length > 0
      ? profile.photos
      : [
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80',
        ];

  const currentPhoto = photos[Math.min(photoIndex, photos.length - 1)];

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-220, 220], [-18, 18]);
  const likeOpacity = useTransform(x, [35, 130], [0, 1]);
  const nopeOpacity = useTransform(x, [-130, -35], [1, 0]);
  const superOpacity = useTransform(y, [-130, -40], [1, 0]);

  const handleDragStart = () => {
    setDragged(true);
  };

  const handleDragEnd = (
    _: unknown,
    info: {
      offset: { x: number; y: number };
      velocity: { x: number; y: number };
    }
  ) => {
    const swipeThreshold = 100;
    const velocityThreshold = 500;

    if (
      (info.offset.y < -swipeThreshold || info.velocity.y < -velocityThreshold) &&
      Math.abs(info.offset.x) < 90
    ) {
      onSwipe('up');
    } else if (
      info.offset.x > swipeThreshold ||
      info.velocity.x > velocityThreshold
    ) {
      onSwipe('right');
    } else if (
      info.offset.x < -swipeThreshold ||
      info.velocity.x < -velocityThreshold
    ) {
      onSwipe('left');
    }

    setTimeout(() => setDragged(false), 80);
  };

  const handlePhotoTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFront || dragged || photos.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;

    if (clickX > rect.width * 0.45) {
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    } else {
      setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
    }
  };

  const exitVariants = {
    right: { x: 460, y: 35, rotate: 24, opacity: 0 },
    left: { x: -460, y: 35, rotate: -24, opacity: 0 },
    up: { x: 0, y: -560, scale: 0.9, opacity: 0 },
  };

  return (
    <motion.div
      style={{
        x: isFront ? x : 0,
        y: isFront ? y : 0,
        rotate: isFront ? rotate : 0,
        zIndex: isFront ? 10 : 5,
      }}
      initial={{ scale: 0.95, opacity: 0.85, y: 10 }}
      animate={{
        scale: isFront ? 1 : 0.95,
        opacity: 1,
        y: isFront ? 0 : 10,
      }}
      exit={
        exitDirection
          ? exitVariants[exitDirection]
          : { opacity: 0, scale: 0.9 }
      }
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 26,
        mass: 0.8,
      }}
      drag={isFront}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.75}
      onDragStart={isFront ? handleDragStart : undefined}
      onDragEnd={isFront ? handleDragEnd : undefined}
      onClick={handlePhotoTap}
      whileTap={isFront ? { scale: 1.015, cursor: 'grabbing' } : undefined}
      className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl bg-zinc-900 border border-zinc-800 select-none cursor-grab will-change-transform"
    >
      <img
        src={currentPhoto}
        alt={profile.name}
        className="w-full h-full object-cover pointer-events-none"
      />

      {/* Barras de progreso de fotos arriba */}
      {photos.length > 1 && (
        <div className="absolute top-3 inset-x-3 z-20 flex gap-1.5 pr-11">
          {photos.map((_, idx) => (
            <div
              key={idx}
              className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  idx === photoIndex
                    ? 'w-full bg-white'
                    : idx < photoIndex
                    ? 'w-full bg-white/80'
                    : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Botón de ojo arriba a la derecha para ver más info */}
      {isFront && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onInspect(profile);
          }}
          aria-label="Ver más información"
          title="Más información"
          className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-xs border border-white/15 flex items-center justify-center text-white shadow-md transition active:scale-90"
        >
          <Eye className="w-4 h-4" />
        </button>
      )}

      {/* Sellos direccionales */}
      {isFront && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-12 left-6 z-20 px-4 py-1.5 border-2 border-emerald-400 text-emerald-400 font-extrabold text-xl rounded-xl -rotate-12 bg-black/50 backdrop-blur-xs"
          >
            LIKE
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-12 right-6 z-20 px-4 py-1.5 border-2 border-rose-500 text-rose-500 font-extrabold text-xl rounded-xl rotate-12 bg-black/50 backdrop-blur-xs"
          >
            PASS
          </motion.div>
          <motion.div
            style={{ opacity: superOpacity }}
            className="absolute bottom-40 inset-x-0 mx-auto w-fit z-20 px-4 py-1.5 border-2 border-sky-400 text-sky-400 font-extrabold text-lg rounded-xl bg-black/55 backdrop-blur-xs"
          >
            SUPER LIKE
          </motion.div>
        </>
      )}

      {/* Información inferior */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-5 pt-24 text-white">
        <div className="flex items-center gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight">{profile.name}</h2>
          <span className="text-xl text-zinc-300 font-medium">
            {getAge(profile.birth_date)}
          </span>
          {profile.verified && (
            <BadgeCheck className="w-5 h-5 text-sky-400 shrink-0" />
          )}
        </div>

        {profile.city && (
          <div className="flex items-center gap-1 text-xs text-zinc-300 mt-1">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{profile.city}</span>
          </div>
        )}

        {profile.bio && (
          <p className="text-sm text-zinc-200 mt-2.5 line-clamp-2 leading-relaxed">
            {profile.bio}
          </p>
        )}
      </div>
    </motion.div>
  );
}