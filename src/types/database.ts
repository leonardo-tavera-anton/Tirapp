export type Gender = 'male' | 'female' | 'other';
export type InterestedIn = 'male' | 'female' | 'everyone';
export type SwipeAction = 'like' | 'pass' | 'superlike';

export interface Profile {
  id: string;
  name: string;
  bio: string | null;
  birth_date: string;
  gender: Gender;
  interested_in: InterestedIn;
  city: string | null;
  latitude?: number | null;
  longitude?: number | null;
  photos: string[];
  verified: boolean;
  created_at?: string;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
  other_user?: Profile;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}