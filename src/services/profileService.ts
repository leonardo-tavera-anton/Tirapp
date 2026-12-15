import { supabase } from './supabase';
import type { InterestedIn, Profile } from '../types/database';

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
  const { data: swipedRows } = await supabase
    .from('swipes')
    .select('swiped_id')
    .eq('swiper_id', currentUserId);

  const excludedIds = [
    currentUserId,
    ...(swipedRows ?? []).map((r) => r.swiped_id),
  ];

  let query = supabase
    .from('profiles')
    .select('*')
    .not('id', 'in', `(${excludedIds.join(',')})`)
    .limit(100);

  if (interestedIn === 'female' || interestedIn === 'male') {
    query = query.eq('gender', interestedIn);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as Profile[];
}