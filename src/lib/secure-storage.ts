import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CHUNK_SIZE = 1800;
const CHUNK_META_SUFFIX = '.__chunk_meta';

type ChunkMeta = { count: number; version: 1 };

const webStorage = {
  async getItem(key: string) {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(key);
  },
  async setItem(key: string, value: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, value);
  },
  async removeItem(key: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
  },
};

async function removeNativeItem(key: string) {
  try {
    const metaRaw = await SecureStore.getItemAsync(`${key}${CHUNK_META_SUFFIX}`);
    if (metaRaw) {
      const meta = JSON.parse(metaRaw) as ChunkMeta;
      if (Number.isInteger(meta.count)) {
        await Promise.all(
          Array.from({ length: meta.count }, (_, index) =>
            SecureStore.deleteItemAsync(`${key}__chunk_${index}`).catch(() => undefined),
          ),
        );
      }
    }
  } catch {
    // Best-effort removal of chunk metadata before deleting the base key.
  }

  await Promise.all([
    SecureStore.deleteItemAsync(key).catch(() => undefined),
    SecureStore.deleteItemAsync(`${key}${CHUNK_META_SUFFIX}`).catch(() => undefined),
  ]);
}

/**
 * Supabase sessions can exceed the iOS keychain's comfortable single-value
 * size, so native sessions are chunked before encryption. Nothing is written to
 * plain AsyncStorage for authentication.
 */
export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return webStorage.getItem(key);

    try {
      const metaRaw = await SecureStore.getItemAsync(`${key}${CHUNK_META_SUFFIX}`);
      if (!metaRaw) {
        return SecureStore.getItemAsync(key);
      }

      const meta = JSON.parse(metaRaw) as ChunkMeta;
      if (!Number.isInteger(meta.count) || meta.count < 1 || meta.count > 24) {
        return SecureStore.getItemAsync(key);
      }

      const chunks = await Promise.all(
        Array.from({ length: meta.count }, (_, index) =>
          SecureStore.getItemAsync(`${key}__chunk_${index}`),
        ),
      );
      if (chunks.some((chunk) => chunk === null)) return null;
      return chunks.join('');
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      await webStorage.setItem(key, value);
      return;
    }

    await removeNativeItem(key);

    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value, {
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      });
      return;
    }

    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'g')) ?? [];
    if (chunks.length > 24) {
      throw new Error('Session token is too large to store securely.');
    }

    for (let index = 0; index < chunks.length; index += 1) {
      await SecureStore.setItemAsync(`${key}__chunk_${index}`, chunks[index], {
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      });
    }

    await SecureStore.setItemAsync(
      `${key}${CHUNK_META_SUFFIX}`,
      JSON.stringify({ count: chunks.length, version: 1 } satisfies ChunkMeta),
      { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY },
    );
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      await webStorage.removeItem(key);
      return;
    }

    await removeNativeItem(key);
  },
};

export async function getLocalItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setLocalItem(key: string, value: unknown) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeLocalItem(key: string) {
  await AsyncStorage.removeItem(key);
}
