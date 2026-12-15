import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';
import { getDiscoverProfiles } from '../services/profileService';
import { recordSwipe } from '../services/swipeService';
import { useAuthStore } from '../store/useAuthStore';
import type { InterestedIn, Profile, SwipeAction } from '../types/database';
import { SwipeDeck } from '../components/SwipeDeck';
import { MatchModal } from '../components/MatchModal';
import { ProfileDetailModal } from '../components/ProfileDetailModal';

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

function getDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): number | null {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

interface DiscoverPageProps {
  onOpenChat: () => void;
}

const MAX_DISTANCE_UNLIMITED = 1000;

export function DiscoverPage({ onOpenChat }: DiscoverPageProps) {
  const { profile } = useAuthStore();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchedUser, setMatchedUser] = useState<Profile | null>(null);
  const [inspectedProfile, setInspectedProfile] = useState<Profile | null>(null);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [genderFilter, setGenderFilter] = useState<InterestedIn>(
    profile?.interested_in ?? 'everyone'
  );
  const [maxDistance, setMaxDistance] = useState<number>(MAX_DISTANCE_UNLIMITED);
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(100);

  useEffect(() => {
    if (profile?.interested_in) {
      setGenderFilter(profile.interested_in);
    }
  }, [profile?.interested_in]);

  const loadFeed = useCallback(async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      const list = await getDiscoverProfiles(profile.id, 'everyone');
      setProfiles(list);
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      const matchesGender =
        genderFilter === 'everyone' || p.gender === genderFilter;

      const age = getAge(p.birth_date);
      const matchesAge = age >= minAge && age <= maxAge;

      const distance = getDistanceKm(
        profile?.latitude,
        profile?.longitude,
        p.latitude,
        p.longitude
      );
      const matchesDistance =
        maxDistance >= MAX_DISTANCE_UNLIMITED ||
        distance === null ||
        distance <= maxDistance;

      return matchesGender && matchesAge && matchesDistance;
    });
  }, [
    profiles,
    genderFilter,
    maxDistance,
    minAge,
    maxAge,
    profile?.latitude,
    profile?.longitude,
  ]);

  const handleAction = async (target: Profile, action: SwipeAction) => {
    if (!profile) return;
    setProfiles((prev) => prev.filter((p) => p.id !== target.id));
    const result = await recordSwipe(profile.id, target.id, action);
    if (result.matched) {
      setMatchedUser(target);
    }
  };

  const resetFilters = () => {
    setGenderFilter(profile?.interested_in ?? 'everyone');
    setMaxDistance(MAX_DISTANCE_UNLIMITED);
    setMinAge(18);
    setMaxAge(100);
  };

  const hasActiveFilters =
    minAge !== 18 ||
    maxAge !== 100 ||
    maxDistance < MAX_DISTANCE_UNLIMITED ||
    genderFilter !== (profile?.interested_in ?? 'everyone');

  if (!profile) return null;

  const genderLabel =
    genderFilter === 'female'
      ? 'Mujeres'
      : genderFilter === 'male'
      ? 'Hombres'
      : 'Todos';

  return (
    <div className="max-w-md mx-auto px-3.5 pt-6 pb-24 text-white">
      <header className="flex items-center justify-between mt-1 mb-3 px-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-rose-500 leading-none">
            Tirapp
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {genderLabel} ·{' '}
            {maxDistance >= MAX_DISTANCE_UNLIMITED
              ? 'Cualquier distancia'
              : `Hasta ${maxDistance} km`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
            filtersOpen || hasActiveFilters
              ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filtros</span>
        </button>
      </header>

      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-3"
          >
            <div className="p-3.5 rounded-2xl bg-zinc-900/95 border border-zinc-800 space-y-3">
              {/* Mostrarme */}
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Mostrarme
                </label>
                <select
                  value={genderFilter}
                  onChange={(e) =>
                    setGenderFilter(e.target.value as InterestedIn)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-xs text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="everyone">Todos</option>
                  <option value="female">Mujeres</option>
                  <option value="male">Hombres</option>
                </select>
              </div>

              {/* Distancia máxima */}
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-zinc-400">Distancia máxima</span>
                  <span className="text-zinc-200 font-semibold">
                    {maxDistance >= MAX_DISTANCE_UNLIMITED
                      ? 'Sin límite'
                      : `Hasta ${maxDistance} km`}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={MAX_DISTANCE_UNLIMITED}
                  step={5}
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>

              {/* Rango de edad 18 - 100 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Rango de edad (18 - 100)</span>
                  <span className="text-zinc-200 font-semibold">
                    {minAge} - {maxAge} años
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1">
                      Mínimo: {minAge}
                    </label>
                    <input
                      type="range"
                      min={18}
                      max={100}
                      value={minAge}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMinAge(val);
                        if (val > maxAge) setMaxAge(val);
                      }}
                      className="w-full accent-rose-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1">
                      Máximo: {maxAge}
                    </label>
                    <input
                      type="range"
                      min={18}
                      max={100}
                      value={maxAge}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMaxAge(val);
                        if (val < minAge) setMinAge(val);
                      }}
                      className="w-full accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5 text-[11px]">
                <span className="text-zinc-400">
                  {filteredProfiles.length} perfiles disponibles
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-rose-400 hover:underline font-medium"
                >
                  Restablecer
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="h-[500px] rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sm text-zinc-400">
          Cargando perfiles...
        </div>
      ) : (
        <SwipeDeck
          profiles={filteredProfiles}
          onAction={handleAction}
          onInspect={(p) => setInspectedProfile(p)}
          onReload={loadFeed}
        />
      )}

      <ProfileDetailModal
        profile={inspectedProfile}
        onClose={() => setInspectedProfile(null)}
      />

      <MatchModal
        matchedUser={matchedUser}
        onClose={() => setMatchedUser(null)}
        onGoToChat={() => {
          setMatchedUser(null);
          onOpenChat();
        }}
      />
    </div>
  );
}