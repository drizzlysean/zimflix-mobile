import { requireSupabase } from '@/lib/supabase';
import type { Language } from '@/types/app';

export type SharedProfile = {
  id: string;
  username?: string;
  fullName?: string;
  avatarUrl?: string;
  bio?: string;
  role?: string;
  preferredLanguage?: Language;
};

export type SharedPreferences = {
  userId: string;
  theme?: string;
  language?: Language;
  autoplay?: boolean;
  captionsDefault?: boolean;
  dataSaver?: boolean;
  reduceMotion?: boolean;
  playbackRate?: number;
};

function str(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export async function fetchSharedProfile(userId: string): Promise<SharedProfile | null> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  const row = data as Record<string, unknown>;
  return {
    id: String(row.id),
    username: str(row.username),
    fullName: str(row.full_name),
    avatarUrl: str(row.avatar_url),
    bio: str(row.bio),
    role: str(row.role),
    preferredLanguage: (str(row.preferred_language) as Language | undefined) ?? undefined,
  };
}

/** Own-row profile update. Privileged columns (role) are never sent from the client. */
export async function updateSharedProfile(
  userId: string,
  patch: { fullName?: string; bio?: string; avatarUrl?: string; preferredLanguage?: Language },
): Promise<boolean> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('profiles')
    .update({
      ...(patch.fullName !== undefined ? { full_name: patch.fullName } : {}),
      ...(patch.bio !== undefined ? { bio: patch.bio } : {}),
      ...(patch.avatarUrl !== undefined ? { avatar_url: patch.avatarUrl } : {}),
      ...(patch.preferredLanguage !== undefined ? { preferred_language: patch.preferredLanguage } : {}),
    })
    .eq('id', userId);
  return !error;
}

export async function fetchSharedPreferences(userId: string): Promise<SharedPreferences | null> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as Record<string, unknown>;
  const num = (key: string) => (typeof row[key] === 'number' ? (row[key] as number) : undefined);
  return {
    userId,
    theme: str(row.theme),
    language: (str(row.language) as Language | undefined) ?? undefined,
    autoplay: typeof row.autoplay === 'boolean' ? row.autoplay : undefined,
    captionsDefault: typeof row.captions_default === 'boolean' ? row.captions_default : undefined,
    dataSaver: typeof row.data_saver === 'boolean' ? row.data_saver : undefined,
    reduceMotion: typeof row.reduce_motion === 'boolean' ? row.reduce_motion : undefined,
    playbackRate: num('playback_rate'),
  };
}

/** Upsert own preferences. ignoreDuplicates preserves web-side choices on first sync. */
export async function ensureSharedPreferences(
  userId: string,
  patch: Partial<SharedPreferences>,
): Promise<boolean> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('user_preferences').upsert(
    {
      user_id: userId,
      ...(patch.theme !== undefined ? { theme: patch.theme } : {}),
      ...(patch.language !== undefined ? { language: patch.language } : {}),
      ...(patch.autoplay !== undefined ? { autoplay: patch.autoplay } : {}),
      ...(patch.captionsDefault !== undefined ? { captions_default: patch.captionsDefault } : {}),
      ...(patch.dataSaver !== undefined ? { data_saver: patch.dataSaver } : {}),
      ...(patch.reduceMotion !== undefined ? { reduce_motion: patch.reduceMotion } : {}),
      ...(patch.playbackRate !== undefined ? { playback_rate: patch.playbackRate } : {}),
    },
    { onConflict: 'user_id', ignoreDuplicates: true },
  );
  return !error;
}
