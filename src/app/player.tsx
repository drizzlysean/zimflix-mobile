import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { ZimVideoPlayer } from '@/components/media/video-player';
import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { Divider, FlagRule, Screen, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { startMediaDownload } from '@/services/downloads';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { brand, radius, spacing } from '@/theme/tokens';

function param(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default function PlayerScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const raw = useLocalSearchParams<{
    url?: string;
    title?: string;
    subtitle?: string;
    poster?: string;
    contentId?: string;
    titleId?: string;
    kind?: string;
    episodeLabel?: string;
    startAt?: string;
    nextUrl?: string;
    nextTitle?: string;
  }>();

  const url = param(raw.url);
  const title = param(raw.title) || 'Untitled';
  const subtitle = param(raw.subtitle) || undefined;
  const poster = param(raw.poster) || undefined;
  const contentId = param(raw.contentId) || undefined;
  const titleId = param(raw.titleId) || contentId;
  const kind = param(raw.kind) || 'video';
  const episodeLabel = param(raw.episodeLabel) || subtitle;
  const startAt = Number(param(raw.startAt)) || 0;
  const nextUrl = param(raw.nextUrl) || undefined;
  const nextTitle = param(raw.nextTitle) || undefined;

  const [rotationLocked, setRotationLocked] = useState(false);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  const inWatchlist = titleId ? watchlist.some((w) => w.titleId === titleId) : false;

  const diagnostics = useMemo(
    () => [
      { label: 'Source', value: url ? (url.includes('.m3u8') ? 'HLS (.m3u8)' : 'Direct file') : 'None attached' },
      { label: 'Resume point', value: startAt > 0 ? `${Math.floor(startAt / 60)}:${String(Math.floor(startAt % 60)).padStart(2, '0')}` : 'Start' },
      { label: 'Subtitles', value: 'Available tracks are offered by the stream, when present' },
      { label: 'Offline', value: 'Download available only for authorised direct files' },
    ],
    [url, startAt],
  );

  const toggleRotation = () => {
    setRotationLocked((v) => !v);
    setDownloadNote(
      rotationLocked
        ? 'Rotation follows your device settings and any fullscreen presentation.'
        : 'Rotation preference saved for this player session. Fullscreen follows device orientation.',
    );
  };

  const download = async () => {
    if (!url || !titleId) return;
    const result = await startMediaDownload({
      titleId,
      title,
      kind: kind === 'audio' ? 'audio' : 'video',
      url,
      posterUrl: poster,
    });
    setDownloadNote(
      result.status === 'complete'
        ? 'Saved to Downloads.'
        : result.error ?? 'Download did not complete.',
    );
  };

  const playNext = () => {
    if (!nextUrl) return;
    router.setParams({ url: nextUrl, title: nextTitle ?? title, startAt: '0' });
  };

  if (!url) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <IconButton icon="chevron-back" label="Go back" onPress={() => router.replace('/(app)/(tabs)')} />
          <AppText variant="title" style={styles.topTitle} numberOfLines={1}>
            {title}
          </AppText>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.bodyPad}>
          <EmptyState
            showMark
            title={t('player.noSource.title')}
            body={t('player.noSource.body')}
            actionLabel="Back to Home"
            onAction={() => router.replace('/(app)/(tabs)')}
          />
          <InlineNotice
            tone="info"
            title="Why is there no stream?"
            body="Zimflix only plays media that a publisher has authorised and attached to a title. Pre-launch catalogue surfaces stay empty until that happens."
          />
        </View>
        <FlagRule height={3} />
      </Screen>
    );
  }

  return (
    <Screen edges={['top']} background="#000000">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.topBarDark}>
          <IconButton icon="chevron-back" label="Close player" variant="dark" onPress={() => router.back()} />
          <AppText variant="title" color="#FFFFFF" style={styles.topTitle} numberOfLines={1}>
            {title}
          </AppText>
          <IconButton
            icon={rotationLocked ? 'lock-closed-outline' : 'lock-open-outline'}
            label={rotationLocked ? 'Unlock rotation' : 'Lock rotation'}
            variant="dark"
            onPress={() => void toggleRotation()}
          />
        </View>

        <View style={styles.playerPad}>
          <ZimVideoPlayer
            url={url}
            title={title}
            subtitle={subtitle}
            posterUrl={poster}
            startAt={startAt}
            contentId={contentId}
            titleId={titleId}
            kind={kind}
            episodeLabel={episodeLabel}
            onEnded={() => undefined}
          />
        </View>

        <View style={styles.actions}>
          <Button
            label={inWatchlist ? 'In watchlist' : 'Watchlist'}
            icon={inWatchlist ? 'checkmark' : 'bookmark-outline'}
            variant="secondary"
            size="sm"
            onPress={() => {
              if (!titleId) return;
              toggleWatchlist({
                id: titleId,
                titleId,
                kind,
                title,
                posterUrl: poster,
                meta: subtitle,
                addedAt: new Date().toISOString(),
              });
            }}
          />
          <Button
            label="Download"
            icon="arrow-down-circle-outline"
            variant="secondary"
            size="sm"
            onPress={() => void download()}
          />
          {nextUrl ? (
            <Button
              label="Next episode"
              iconRight="play-forward-outline"
              variant="primary"
              size="sm"
              onPress={playNext}
            />
          ) : null}
        </View>

        {downloadNote ? <InlineNotice tone="info" body={downloadNote} /> : null}

        <View style={styles.detailsPad}>
          <SectionHeader eyebrow="Now watching" title={t('player.details')} />
          <SurfaceCard>
            <AppText variant="body" color={theme.colors.textSecondary}>
              {subtitle ?? 'No synopsis was supplied with this stream.'}
            </AppText>
            <Divider style={{ marginVertical: spacing.md }} />
            <AppText variant="labelStrong">{t('player.diagnostics')}</AppText>
            {diagnostics.map((row) => (
              <View key={row.label} style={styles.diagRow}>
                <AppText variant="label" color={theme.colors.textMuted}>
                  {row.label}
                </AppText>
                <AppText variant="label" style={styles.diagValue}>
                  {row.value}
                </AppText>
              </View>
            ))}
            <View style={styles.diagRow}>
              <Ionicons name="information-circle-outline" size={15} color={theme.colors.textMuted} />
              <AppText variant="caption" color={theme.colors.textMuted} style={styles.diagValue}>
                Progress saves on this device. Quality adapts automatically for HLS streams.
              </AppText>
            </View>
          </SurfaceCard>
          <View style={[styles.flagLine, { backgroundColor: brand.forestDeep }]}>
            <FlagRule height={3} />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xxl, gap: spacing.md },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  topBarDark: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    backgroundColor: '#000000',
  },
  topTitle: { flex: 1 },
  bodyPad: { padding: spacing.lg, gap: spacing.md },
  playerPad: { paddingHorizontal: spacing.md },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  detailsPad: { paddingHorizontal: spacing.lg, gap: spacing.md },
  diagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 5,
  },
  diagValue: { flex: 1, textAlign: 'right' },
  flagLine: { borderRadius: radius.md, overflow: 'hidden', marginTop: spacing.sm },
});
