import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { useAppStore } from '@/store/app-store';
import type { DownloadItem } from '@/types/app';

function safeFileName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'zimflix-media';
}

function extensionFor(url: string, kind: DownloadItem['kind']) {
  const clean = url.split('?')[0];
  const match = clean.match(/\.([a-z0-9]{2,5})$/i);
  if (match) return match[1].toLowerCase();
  if (clean.includes('.m3u8')) return 'm3u8';
  return kind === 'audio' ? 'mp3' : 'mp4';
}

/**
 * Downloads an explicitly authorised media URL to the app document directory.
 * HLS playlists cannot be saved as a single playable file this way, so those
 * are rejected with an honest message instead of producing a broken file.
 * On web, downloads are a no-op with an explanatory failure state.
 */
export async function startMediaDownload(input: {
  titleId: string;
  title: string;
  kind: DownloadItem['kind'];
  url: string;
  posterUrl?: string;
}): Promise<DownloadItem> {
  const store = useAppStore.getState();
  const id = `${input.titleId}-${Date.now()}`;
  const item: DownloadItem = {
    id,
    titleId: input.titleId,
    title: input.title,
    kind: input.kind,
    posterUrl: input.posterUrl,
    status: 'queued',
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  store.addDownload(item);

  if (Platform.OS === 'web') {
    store.updateDownload(id, {
      status: 'failed',
      error: 'Downloads are available in the Android and iOS apps, not in the web preview.',
    });
    return { ...item, status: 'failed' };
  }

  if (/\.m3u8(\?|$)/i.test(input.url)) {
    store.updateDownload(id, {
      status: 'failed',
      error: 'This is an adaptive (HLS) stream. Offline copies require a packaged download from the publisher, which is not configured yet.',
    });
    return { ...item, status: 'failed' };
  }

  const dir = FileSystem.documentDirectory;
  if (!dir) {
    store.updateDownload(id, { status: 'failed', error: 'Device storage is unavailable.' });
    return { ...item, status: 'failed' };
  }

  const ext = extensionFor(input.url, input.kind);
  const localUri = `${dir}${safeFileName(input.title)}-${id}.${ext}`;

  try {
    store.updateDownload(id, { status: 'downloading', progress: 0 });
    const resumable = FileSystem.createDownloadResumable(input.url, localUri, {}, (progress) => {
      const pct = progress.totalBytesExpectedToWrite > 0
        ? (progress.totalBytesWritten / progress.totalBytesExpectedToWrite) * 100
        : 0;
      useAppStore.getState().updateDownload(id, {
        progress: pct,
        bytesDownloaded: progress.totalBytesWritten,
        bytesTotal: progress.totalBytesExpectedToWrite || undefined,
      });
    });
    const result = await resumable.downloadAsync();
    if (!result || result.status < 200 || result.status >= 300) {
      throw new Error(`Download failed (HTTP ${result?.status ?? 'unknown'}).`);
    }
    store.updateDownload(id, { status: 'complete', progress: 100, localUri: result.uri });
    return { ...item, status: 'complete', progress: 100, localUri: result.uri };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Download failed.';
    store.updateDownload(id, { status: 'failed', error: message });
    return { ...item, status: 'failed', error: message };
  }
}

export async function deleteDownloadFile(item: DownloadItem): Promise<void> {
  if (item.localUri && Platform.OS !== 'web') {
    await FileSystem.deleteAsync(item.localUri, { idempotent: true }).catch(() => undefined);
  }
  useAppStore.getState().removeDownload(item.id);
}
