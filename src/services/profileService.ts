import { supabase } from './supabase';
import type { Profile, InterestedIn } from '../types/database';

export async function getDiscoverProfiles(
  currentUserId: string,
  interestedIn: InterestedIn,
  city?: string
): Promise<Profile[]> {
  const { data: swipedRows, error: swipeError } = await supabase
    .from('swipes')
    .select('swiped_id')
    .eq('swiper_id', currentUserId);

  if (swipeError) throw swipeError;

  const excludedIds = [
    currentUserId,
    ...(swipedRows ?? []).map((row) => row.swiped_id),
  ];

  let query = supabase
    .from('profiles')
    .select('*')
    .not('id', 'in', `(${excludedIds.join(',')})`)
    .limit(20);

  if (interestedIn === 'male') {
    query = query.eq('gender', 'male');
  } else if (interestedIn === 'female') {
    query = query.eq('gender', 'female');
  }

  if (city && city.trim() !== '') {
    query = query.ilike('city', `%${city.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function upsertProfile(
  profileData: Omit<Profile, 'created_at'>
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profileData, { onConflict: 'id' })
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