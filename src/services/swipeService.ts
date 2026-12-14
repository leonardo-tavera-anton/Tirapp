import { supabase } from './supabase';
import type { SwipeAction, Match, Profile } from '../types/database';

export async function sendSwipe(
  swiperId: string,
  swipedId: string,
  action: SwipeAction
): Promise<{ isMatch: boolean; match?: Match }> {
  const { error } = await supabase.from('swipes').insert({
    swiper_id: swiperId,
    swiped_id: swipedId,
    action,
  });

  if (error) throw error;

  if (action === 'like' || action === 'superlike') {
    const [u1, u2] = [swiperId, swipedId].sort();
    const { data: matchData } = await supabase
      .from('matches')
      .select('*')
      .eq('user1_id', u1)
      .eq('user2_id', u2)
      .maybeSingle();

    if (matchData) {
      return { isMatch: true, match: matchData as Match };
    }
  }

  return { isMatch: false };
}

export async function getMatchesWithProfiles(
  currentUserId: string
): Promise<Match[]> {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .or(`user1_id.eq.${currentUserId},user2_id.eq.${currentUserId}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  if (!data || data.length === 0) return [];

  const otherIds = data.map((m) =>
    m.user1_id === currentUserId ? m.user2_id : m.user1_id
  );

  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .in('id', otherIds);

  const profileMap = new Map<string, Profile>(
    (profiles ?? []).map((p) => [p.id, p as Profile])
  );

  return data.map((m) => {
    const otherId = m.user1_id === currentUserId ? m.user2_id : m.user1_id;
    return {
      ...(m as Match),
      other_user: profileMap.get(otherId),
    };
  });
}