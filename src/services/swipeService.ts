import { supabase } from './supabase';
import type { Match, Profile, SwipeAction } from '../types/database';

export async function recordSwipe(
  swiperId: string,
  targetId: string,
  action: SwipeAction
): Promise<{ matched: boolean }> {
  const { error } = await supabase.from('swipes').insert({
    swiper_id: swiperId,
    swiped_id: targetId,
    action,
  });

  if (error) {
    throw error;
  }

  if (action === 'pass') {
    return { matched: false };
  }

  // Revisa si el otro usuario ya dio like o superlike (o si el trigger ya creó el match)
  const { data: reverseSwipe } = await supabase
    .from('swipes')
    .select('id')
    .eq('swiper_id', targetId)
    .eq('target_id', swiperId)
    .in('action', ['like', 'superlike'])
    .maybeSingle();

  const { data: existingMatch } = await supabase
    .from('matches')
    .select('id')
    .or(
      `and(user1_id.eq.${swiperId},user2_id.eq.${targetId}),and(user1_id.eq.${targetId},user2_id.eq.${swiperId})`
    )
    .maybeSingle();

  return { matched: Boolean(reverseSwipe || existingMatch) };
}

export async function getMatchesWithProfiles(userId: string): Promise<Match[]> {
  const { data: matchesData, error } = await supabase
    .from('matches')
    .select('*')
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error || !matchesData) {
    return [];
  }

  const otherIds = matchesData.map((m) =>
    m.user1_id === userId ? m.user2_id : m.user1_id
  );

  if (otherIds.length === 0) {
    return [];
  }

  const { data: profilesData } = await supabase
    .from('profiles')
    .select('*')
    .in('id', otherIds);

  const profileMap = new Map<string, Profile>(
    (profilesData ?? []).map((p) => [p.id, p as Profile])
  );

  return matchesData.map((m) => {
    const otherId = m.user1_id === userId ? m.user2_id : m.user1_id;
    return {
      ...(m as Match),
      other_user: profileMap.get(otherId),
    };
  });
}