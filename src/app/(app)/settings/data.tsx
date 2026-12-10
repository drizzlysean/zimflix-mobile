import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { clearVideoCacheAsync, getCurrentVideoCacheSize } from 'expo-video';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ListRow, ToggleRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { formatBytes } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useNetworkStatus } from '@/hooks/use-network-status';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function DataSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const playback = useAppStore((s) => s.playback);
  const updatePlayback = useAppStore((s) => s.updatePlayback);
  const downloads = useAppStore((s) => s.downloads);
  const { isOffline, isConnected } = useNetworkStatus();

  const [cacheSize, setCacheSize] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const completedBytes = downloads
    .filter((d) => d.status === 'complete')
    .reduce((sum, d) => sum + (d.bytesTotal ?? 0), 0);

  const refreshCache = async () => {
    try {
      const size = await getCurrentVideoCacheSize();
      setCacheSize(size ?? 0);
    } catch {
      setCacheSize(null);
    }
  };

  const clearCache = async () => {
    setBusy(true);
    try {
      await clearVideoCacheAsync();
      await refreshCache();
      setNote(t('settings.data.cacheCleared'));
    } catch {
      setNote('Video cache could not be cleared on this device.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.data')} eyebrow={t('settings.dataBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.statusCard}>
          <View style={styles.statusRow}>
            <AppText variant="labelStrong">{isOffline ? 'Offline' : 'Connected'}</AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {isConnected === null ? 'Checking…' : isOffline ? 'Saved items stay available' : 'Catalogue and streaming ready'}
            </AppText>
          </View>
          <AppText variant="caption" color={theme.colors.textMuted}>
            {isOffline
              ? 'You are offline. Downloads and saved lessons remain playable; catalogue browsing waits for a connection.'
              : 'Playback adapts to your connection. Downloads default to Wi-Fi only.'}
          </AppText>
        </SurfaceCard>

        <View>
          <SectionHeader eyebrow="Playback data" title={t('settings.data.videoQuality')} />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            <ToggleRow
              icon="wifi-outline"
              title={t('settings.playback.wifi')}
              body="Pause new downloads on mobile data."
              value={playback.wifiOnlyDownloads}
              onValueChange={(value) => updatePlayback({ wifiOnlyDownloads: value })}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <ListRow
              icon="arrow-down-circle-outline"
              title={t('settings.playback.downloadQuality')}
              body={playback.downloadQuality === 'high' ? t('settings.playback.high') : t('settings.playback.standard')}
              onPress={() => router.push('/(app)/settings/playback')}
            />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Storage" title={t('settings.data.cache')} />
          <SurfaceCard style={styles.cacheCard}>
            <View style={styles.cacheRow}>
              <AppText variant="label" color={theme.colors.textSecondary}>
                Downloads on this device
              </AppText>
              <AppText variant="labelStrong">{formatBytes(completedBytes)}</AppText>
            </View>
            <View style={styles.cacheRow}>
              <AppText variant="label" color={theme.colors.textSecondary}>
                Video cache
              </AppText>
              <AppText variant="labelStrong">
                {cacheSize === null ? 'Unknown' : formatBytes(cacheSize)}
              </AppText>
            </View>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {t('settings.data.clearCacheBody')}
            </AppText>
            <View style={styles.cacheActions}>
              <Button label="Refresh" size="sm" variant="secondary" onPress={() => void refreshCache()} />
              <Button
                label={t('settings.data.clearCache')}
                size="sm"
                variant="danger"
                loading={busy}
                onPress={() => void clearCache()}
              />
            </View>
          </SurfaceCard>
        </View>

        {note ? <InlineNotice tone="success" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  statusCard: { gap: spacing.xs },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  toggleCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  cacheCard: { gap: spacing.md },
  cacheRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cacheActions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
