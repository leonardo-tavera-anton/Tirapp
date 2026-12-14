import { useEffect, useState, useCallback } from 'react';
import { getDiscoverProfiles } from '../services/profileService';
import { sendSwipe } from '../services/swipeService';
import { useAuthStore } from '../store/useAuthStore';
import type { Profile, SwipeAction } from '../types/database';
import { SwipeDeck } from '../components/SwipeDeck';
import { MatchModal } from '../components/MatchModal';

interface DiscoverPageProps {
  onOpenMatches: () => void;
}

export function DiscoverPage({ onOpenMatches }: DiscoverPageProps) {
  const { profile } = useAuthStore();
  const [candidates, setCandidates] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchedUser, setMatchedUser] = useState<Profile | null>(null);

  const loadFeed = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const list = await getDiscoverProfiles(
        profile.id,
        profile.interested_in,
        profile.city
      );
      setCandidates(list);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleAction = async (target: Profile, action: SwipeAction) => {
    if (!profile) return;
    setCandidates((prev) => prev.filter((item) => item.id !== target.id));

    const result = await sendSwipe(profile.id, target.id, action);
    if (result.isMatch) {
      setMatchedUser(target);
    }
  };

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-extrabold text-rose-500">Tirapp</h1>
        <span className="text-xs text-zinc-400">{profile?.city || 'Explorar'}</span>
      </header>

      {loading ? (
        <div className="h-[450px] rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 text-sm">
          Buscando perfiles...
        </div>
      ) : (
        <SwipeDeck
          profiles={candidates}
          onAction={handleAction}
          onReload={loadFeed}
        />
      )}

      <MatchModal
        matchedUser={matchedUser}
        onClose={() => setMatchedUser(null)}
        onGoToChat={() => {
          setMatchedUser(null);
          onOpenMatches();
        }}
      />
    </div>
  );
}