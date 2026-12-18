import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

import { requireSupabase } from '@/lib/supabase';

/**
 * Shared Supabase Storage helpers (see docs/storage-buckets.sql).
 * Bucket access is RLS-enforced server-side; the client defaults to deny and
 * only ever writes under the signed-in user's own folder (`<uid>/...`).
 */
export const AVATAR_BUCKET = 'avatars';
export const CREATOR_UPLOADS_BUCKET = 'creator-uploads';

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const MAX_CREATOR_MEDIA_BYTES = 500 * 1024 * 1024;
export const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type UploadProgress = (fraction: number) => void;

function extensionFor(uri: string, mimeType?: string): string {
  const fromUri = uri.split('?')[0].match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase();
  if (fromUri && fromUri !== 'tmp') return fromUri;
  if (mimeType?.includes('png')) return 'png';
  if (mimeType?.includes('webp')) return 'webp';
  if (mimeType?.includes('mp4')) return 'mp4';
  if (mimeType?.includes('mpeg') || mimeType?.includes('mp3')) return 'mp3';
  return 'bin';
}

/** Convert a local file:// URI to a Blob for the Supabase storage client (no-op on web). */
async function toBlob(uri: string, mimeType?: string): Promise<Blob> {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    return response.blob();
  }
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists) throw new Error('Selected file could not be read on this device.');
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const byteCharacters = atob(base64);
  const bytes = new Uint8Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i += 1) bytes[i] = byteCharacters.charCodeAt(i);
  return new Blob([bytes], { type: mimeType ?? 'application/octet-stream' });
}

export function validateImageFile(input: { uri: string; mimeType?: string; size?: number }): string | null {
  if (input.mimeType && !(AVATAR_MIME_TYPES as readonly string[]).includes(input.mimeType)) {
    return 'Please choose a JPG, PNG or WebP image.';
  }
  if (input.size !== undefined && input.size > MAX_AVATAR_BYTES) {
    return 'Image is too large (max 5 MB).';
  }
  return null;
}

export function avatarObjectPath(userId: string, input: { uri: string; mimeType?: string }): string {
  return `${userId}/avatar.${extensionFor(input.uri, input.mimeType)}`;
}

export function creatorUploadPath(
  userId: string,
  kind: 'video' | 'audio' | 'image',
  input: { uri: string; mimeType?: string },
): string {
  const stamp = Date.now().toString(36);
  return `${userId}/${kind}/${stamp}.${extensionFor(input.uri, input.mimeType)}`;
}

/**
 * Upload a profile picture to the `avatars` bucket and return its public URL.
 * Caller is responsible for persisting the URL (profiles.avatar_url via
 * updateSharedProfile) and for client-side validation messaging.
 */
export async function uploadAvatar(
  userId: string,
  input: { uri: string; mimeType?: string; size?: number },
): Promise<string> {
  const supabase = requireSupabase();
  const invalid = validateImageFile(input);
  if (invalid) throw new Error(invalid);
  const path = avatarObjectPath(userId, input);
  const blob = await toBlob(input.uri, input.mimeType);
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, blob, { contentType: input.mimeType ?? blob.type, upsert: true });
  if (error) throw new Error(error.message);
  return supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Upload creator staging media (draft only — never implies published). */
export async function uploadCreatorMedia(
  userId: string,
  kind: 'video' | 'audio' | 'image',
  input: { uri: string; mimeType?: string; size?: number },
  onProgress?: UploadProgress,
): Promise<{ path: string }> {
  const supabase = requireSupabase();
  if (input.size !== undefined && input.size > MAX_CREATOR_MEDIA_BYTES) {
    throw new Error('File is too large for Creator Studio uploads (max 500 MB).');
  }
  const path = creatorUploadPath(userId, kind, input);
  const blob = await toBlob(input.uri, input.mimeType);
  onProgress?.(0.05);
  const { error } = await supabase.storage
    .from(CREATOR_UPLOADS_BUCKET)
    .upload(path, blob, { contentType: input.mimeType ?? blob.type, upsert: false });
  onProgress?.(1);
  if (error) throw new Error(error.message);
  return { path };
}
