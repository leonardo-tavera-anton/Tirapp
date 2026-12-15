import { supabase } from './supabase';
import type { InterestedIn, Profile } from '../types/database';

function shuffleProfiles(items: Profile[]): Profile[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data as Profile | null;
}

export async function upsertProfile(
  profileData: Partial<Profile> & { id: string }
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profileData)
    .select()
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function uploadProfilePhoto(
  userId: string,
  file: File
): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${userId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function getDiscoverProfiles(
  currentUserId: string,
  interestedIn: InterestedIn
): Promise<Profile[]> {
  const { data: swipedRows, error: swipeError } = await supabase
    .from('swipes')
    .select('swiped_id')
    .eq('swiper_id', currentUserId);

  if (swipeError) throw swipeError;

  const excludedSet = new Set<string>([
    currentUserId,
    ...(swipedRows ?? []).map((r) => r.swiped_id).filter(Boolean),
  ]);

  if (interestedIn === 'everyone') {
    const [femalesRes, malesRes, othersRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('gender', 'female').limit(150),
      supabase.from('profiles').select('*').eq('gender', 'male').limit(150),
      supabase.from('profiles').select('*').eq('gender', 'other').limit(50),
    ]);

    if (femalesRes.error) throw femalesRes.error;
    if (malesRes.error) throw malesRes.error;
    if (othersRes.error) throw othersRes.error;

    const combined = [
      ...((femalesRes.data ?? []) as Profile[]),
      ...((malesRes.data ?? []) as Profile[]),
      ...((othersRes.data ?? []) as Profile[]),
    ].filter((p) => !excludedSet.has(p.id));

    return shuffleProfiles(combined);
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('gender', interestedIn)
    .limit(200);

  if (error) throw error;

  const filtered = ((data ?? []) as Profile[]).filter(
    (p) => !excludedSet.has(p.id)
  );
  return shuffleProfiles(filtered);
}