import { AnimatePresence, motion } from 'framer-motion';
import { X, MapPin, BadgeCheck, Sparkles } from 'lucide-react';
import type { Profile } from '../types/database';

interface ProfileDetailModalProps {
  profile: Profile | null;
  onClose: () => void;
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

export function ProfileDetailModal({
  profile,
  onClose,
}: ProfileDetailModalProps) {
  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[86vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-3xl text-white shadow-2xl"
          >
            <div className="relative h-64 w-full">
              <img
                src={
                  profile.photos?.[0] ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80'
                }
                alt={profile.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-black/40" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar detalles"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 flex items-center justify-center text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 -mt-6 relative space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-extrabold tracking-tight">
                    {profile.name}
                  </h2>
                  <span className="text-xl text-zinc-300 font-medium">
                    {getAge(profile.birth_date)} años
                  </span>
                  {profile.verified && (
                    <BadgeCheck className="w-5 h-5 text-sky-400 shrink-0" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-300">
                  {profile.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      {profile.city}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 capitalize">
                    {profile.gender === 'female'
                      ? 'Mujer'
                      : profile.gender === 'male'
                      ? 'Hombre'
                      : 'Otro'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800/80">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                  Acerca de {profile.name.split(' ')[0]}
                </p>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  {profile.bio || 'Este perfil aún no ha escrito una biografía.'}
                </p>
              </div>

              {profile.photos && profile.photos.length > 1 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">
                    Más fotos ({profile.photos.length})
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {profile.photos.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`${profile.name} ${idx + 1}`}
                        className="h-24 w-full object-cover rounded-xl border border-zinc-800"
                      />
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold transition"
              >
                Volver a descubrir
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}