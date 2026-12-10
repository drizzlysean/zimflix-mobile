import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/controls';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { Badge, PageHeader, Screen, ScreenScroll } from '@/components/ui/screen';
import { formatBytes, formatDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { deleteDownloadFile } from '@/services/downloads';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function DownloadsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const downloads = useAppStore((s) => s.downloads);
  const removeDownload = useAppStore((s) => s.removeDownload);
  const updateDownload = useAppStore((s) => s.updateDownload);
  const playback = useAppStore((s) => s.playback);
  const [note, setNote] = useState<string | null>(null);

  const playDownload = (itemId: string, titleId: string, title: string) => {
    const item = downloads.find((d) => d.id === itemId);
    if (!item?.localUri) {
      setNote('This download is not available to play yet.');
      return;
    }
    if (item.kind === 'audio') {
      router.push({ pathname: '/audio', params: { url: item.localUri, title, subtitle: 'Downloaded audio' } });
      return;
    }
    router.push({
      pathname: '/player',
      params: {
        url: item.localUri,
        title,
        contentId: item.id,
        titleId,
        kind: item.kind === 'lesson' ? 'lesson' : 'video',
      },
    });
  };

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('downloads.title')} eyebrow="On this device" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <InlineNotice
          tone="info"
          title="Before you download"
          body={`${t('downloads.wifiNote')} ${playback.wifiOnlyDownloads ? 'Wi-Fi only is on.' : 'Wi-Fi only is off — downloads may use mobile data.'} Adaptive (HLS) streams need packaged offline copies from publishers.`}
        />

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        {downloads.length === 0 ? (
          <EmptyState
            icon="arrow-down-circle-outline"
            title={t('downloads.empty.title')}
            body={t('downloads.empty.body')}
            actionLabel="Browse Play"
            onAction={() => router.push('/(app)/play')}
            secondaryLabel="Open Study"
            onSecondary={() => router.push('/(app)/(tabs)/study')}
          />
        ) : (
          <View style={styles.list}>
            {downloads.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.downloadCard,
                  { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
                ]}
              >
                <View style={[styles.artwork, { backgroundColor: theme.colors.surfaceMuted }]}>
                  {item.posterUrl ? (
                    <Image source={{ uri: item.posterUrl }} style={styles.artworkImage} contentFit="cover" />
                  ) : (
                    <Ionicons
                      name={item.kind === 'audio' ? 'musical-notes-outline' : 'play-circle-outline'}
                      size={22}
                      color={theme.colors.primary}
                    />
                  )}
                </View>
                <View style={styles.downloadCopy}>
                  <View style={styles.titleRow}>
                    <AppText variant="labelStrong" numberOfLines={1} style={styles.titleText}>
                      {item.title}
                    </AppText>
                    <Badge
                      label={item.status.toUpperCase()}
                      tone={item.status === 'complete' ? 'lime' : item.status === 'failed' ? 'red' : 'gold'}
                    />
                  </View>
                  <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                    {[formatDate(item.createdAt), item.bytesTotal ? formatBytes(item.bytesTotal) : undefined]
                      .filter(Boolean)
                      .join(' · ')}
                  </AppText>
                  {item.status === 'downloading' || item.status === 'queued' ? (
                    <ProgressBar progress={item.progress} height={4} />
                  ) : null}
                  {item.error ? (
                    <AppText variant="caption" color={theme.colors.danger} numberOfLines={2}>
                      {item.error}
                    </AppText>
                  ) : null}
                  <View style={styles.actions}>
                    {item.status === 'complete' && item.localUri ? (
                      <Button label="Play" size="sm" icon="play" onPress={() => playDownload(item.id, item.titleId, item.title)} />
                    ) : null}
                    {item.status === 'failed' ? (
                      <Button
                        label={t('common.retry')}
                        size="sm"
                        variant="secondary"
                        onPress={() => updateDownload(item.id, { status: 'queued', progress: 0, error: undefined })}
                      />
                    ) : null}
                    <IconButton
                      icon="trash-outline"
                      label={`Remove ${item.title}`}
                      variant="ghost"
                      size={36}
                      onPress={() => void deleteDownloadFile(item).catch(() => removeDownload(item.id))}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  list: { gap: spacing.sm },
  downloadCard: {
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  artwork: { width: 64, height: 64, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artworkImage: { width: '100%', height: '100%' },
  downloadCopy: { flex: 1, gap: 5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  titleText: { flex: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
});
