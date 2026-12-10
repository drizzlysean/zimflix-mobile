import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BrandMark } from '@/components/brand/brand-mark';
import { EpisodeRow } from '@/components/ui/cards';
import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, Divider, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { formatDuration, formatRelativeDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchTitle, titlePlayback } from '@/services/catalogue';
import { startMediaDownload } from '@/services/downloads';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function TitleDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  const watchProgress = useAppStore((s) => s.watchProgress);

  const query = useQuery({
    queryKey: ['title', id],
    queryFn: () => fetchTitle(id),
    enabled: Boolean(id) && isSupabaseConfigured,
    staleTime: 60_000,
  });

  const title = query.data ?? null;
  const inWatchlist = useMemo(
    () => (title ? watchlist.some((w) => w.titleId === title.id) : false),
    [watchlist, title],
  );

  const resume = useMemo(() => {
    if (!title) return null;
    const entries = Object.values(watchProgress).filter((p) => p.titleId === title.id);
    return entries[0] ?? null;
  }, [title, watchProgress]);

  const openPlayer = (episodeId?: string) => {
    if (!title) return;
    const episode = episodeId ? title.episodes.find((e) => e.id === episodeId) ?? null : null;
    const source = titlePlayback(title, episode);
    if (!source) {
      setNote(t('player.noSource.body'));
      return;
    }
    const startAt = resume && (!episode || resume.contentId === episode.id) ? resume.positionSeconds : 0;
    const nextEpisode = episode
      ? title.episodes.find(
          (e) =>
            e.seasonNumber > episode.seasonNumber ||
            (e.seasonNumber === episode.seasonNumber && e.episodeNumber > episode.episodeNumber),
        )
      : undefined;
    const nextSource = nextEpisode ? titlePlayback(title, nextEpisode) : null;

    router.push({
      pathname: '/player',
      params: {
        url: source.url,
        title: source.title,
        subtitle: source.subtitle ?? '',
        poster: source.posterUrl ?? '',
        contentId: episode?.id ?? title.id,
        titleId: title.id,
        kind: title.kind,
        episodeLabel: episode ? `${episode.name}` : '',
        startAt: String(startAt ?? 0),
        nextUrl: nextSource?.url ?? '',
        nextTitle: nextSource?.title ?? '',
      },
    });
  };

  const download = async () => {
    if (!title) return;
    const source = titlePlayback(title, null);
    if (!source) {
      setNote(t('player.noSource.body'));
      return;
    }
    setBusy(true);
    const result = await startMediaDownload({
      titleId: title.id,
      title: title.title,
      kind: 'video',
      url: source.url,
      posterUrl: title.posterUrl,
    });
    setBusy(false);
    setNote(
      result.status === 'complete'
        ? 'Saved to Downloads.'
        : result.error ?? 'Download did not complete.',
    );
  };

  if (query.isLoading) {
    return (
      <Screen edges={['top']}>
        <PageHeader title="Play" eyebrow={t('dest.play')} />
        <View style={styles.loadingPad}>
          <Skeleton height={220} radiusValue={22} />
          <Skeleton height={20} width="55%" />
          <Skeleton height={16} width="80%" />
          <Skeleton height={16} width="65%" />
        </View>
      </Screen>
    );
  }

  if (!title) {
    return (
      <Screen edges={['top']}>
        <PageHeader title="Play" eyebrow={t('dest.play')} />
        <View style={styles.loadingPad}>
          <EmptyState
            showMark
            title={query.isError ? 'This title could not be loaded' : 'Title not published'}
            body={
              query.isError
                ? 'The catalogue could not be reached. Check your connection and try again.'
                : isSupabaseConfigured
                  ? 'This title has not been published, or it was removed by its publisher.'
                  : 'No catalogue backend is connected to this build, so published titles cannot be opened yet.'
            }
            actionLabel={query.isError ? t('common.retry') : 'Back to Play'}
            onAction={() => (query.isError ? void query.refetch() : router.replace('/(app)/play'))}
            secondaryLabel="Go to Home"
            onSecondary={() => router.replace('/(app)/(tabs)')}
          />
        </View>
      </Screen>
    );
  }

  const meta = [
    title.releaseYear ? String(title.releaseYear) : undefined,
    title.durationSeconds ? formatDuration(title.durationSeconds) : undefined,
    title.ageRating,
    formatRelativeDate(title.publishedAt),
  ]
    .filter(Boolean)
    .join(' · ');

  const fallbackSource = titlePlayback(title, null);
  const heroImage = title.backdropUrl ?? title.posterUrl;

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={title.title}
        eyebrow={t('dest.play')}
        right={<IconButton icon="share-outline" label="Share" onPress={() => setNote('Sharing opens once published titles have public links.')} />}
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          {heroImage ? (
            <Image source={{ uri: heroImage }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <View style={styles.heroFallback}>
              <BrandMark size={72} />
              <AppText variant="caption" color="rgba(255,255,255,0.65)">
                No artwork published
              </AppText>
            </View>
          )}
          <LinearGradient colors={['transparent', 'rgba(2,12,6,0.92)']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroBadges}>
            <Badge label={title.kind === 'series' ? 'SERIES' : 'FILM'} tone="gold" />
            {title.genres.slice(0, 2).map((g) => (
              <Badge key={g} label={g.toUpperCase()} tone="neutral" />
            ))}
          </View>
          <View style={styles.heroCopy}>
            <AppText variant="h2" color="#FFFFFF">
              {title.title}
            </AppText>
            {meta ? (
              <AppText variant="caption" color="rgba(255,255,255,0.75)">
                {meta}
              </AppText>
            ) : null}
          </View>
        </View>

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}
        {!fallbackSource && title.episodes.length === 0 ? (
          <InlineNotice
            tone="warning"
            title={t('player.noSource.title')}
            body={t('player.noSource.body')}
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            label={resume && resume.positionSeconds > 0 ? t('player.resume') : t('player.play')}
            icon="play"
            onPress={() => openPlayer(resume?.episodeLabel ? title.episodes.find((e) => `${e.name}` === resume.episodeLabel)?.id : undefined)}
            style={{ flex: 1 }}
          />
          <Button
            label={inWatchlist ? 'Saved' : 'Watchlist'}
            icon={inWatchlist ? 'checkmark' : 'bookmark-outline'}
            variant="secondary"
            onPress={() =>
              toggleWatchlist({
                id: title.id,
                titleId: title.id,
                kind: title.kind,
                title: title.title,
                posterUrl: title.posterUrl,
                meta,
                addedAt: new Date().toISOString(),
              })
            }
          />
          <Button
            label="Download"
            icon="arrow-down-circle-outline"
            variant="secondary"
            loading={busy}
            onPress={() => void download()}
          />
        </View>

        {resume && resume.positionSeconds > 0 ? (
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.resumeNote}>
            {t('player.resumeAt')} {formatDuration(resume.positionSeconds)}
            {resume.durationSeconds > 0 ? ` of ${formatDuration(resume.durationSeconds)}` : ''}
          </AppText>
        ) : null}

        {title.synopsis ? (
          <View>
            <SectionHeader eyebrow="Story" title={t('player.about')} />
            <SurfaceCard>
              <AppText variant="body" color={theme.colors.textSecondary}>
                {title.synopsis}
              </AppText>
            </SurfaceCard>
          </View>
        ) : null}

        {title.creator ? (
          <SurfaceCard>
            <AppText variant="eyebrow" color={theme.colors.textMuted}>
              Creator
            </AppText>
            <View style={styles.creatorRow}>
              <AppText variant="title">
                {title.creator.name} {title.creator.verified ? '✓' : ''}
              </AppText>
              {title.creator.handle ? (
                <AppText variant="caption" color={theme.colors.textMuted}>
                  @{title.creator.handle}
                </AppText>
              ) : null}
            </View>
          </SurfaceCard>
        ) : null}

        {title.episodes.length > 0 ? (
          <View>
            <SectionHeader eyebrow="Episodes" title={t('player.episodes')} />
            <SurfaceCard padded={false} style={styles.episodeCard}>
              {title.episodes.map((episode, index) => {
                const progressEntry = watchProgress[episode.id];
                const progress =
                  progressEntry && progressEntry.durationSeconds > 0
                    ? (progressEntry.positionSeconds / progressEntry.durationSeconds) * 100
                    : undefined;
                const hasSource = Boolean(episode.streamUrl);
                return (
                  <View key={episode.id}>
                    {index > 0 ? <Divider /> : null}
                    <EpisodeRow
                      index={episode.episodeNumber}
                      title={episode.name}
                      subtitle={episode.synopsis}
                      duration={episode.durationSeconds ? formatDuration(episode.durationSeconds) : undefined}
                      progress={progress}
                      locked={!hasSource}
                      onPress={hasSource ? () => openPlayer(episode.id) : undefined}
                    />
                  </View>
                );
              })}
            </SurfaceCard>
          </View>
        ) : null}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  loadingPad: { padding: spacing.lg, gap: spacing.md },
  hero: {
    height: 280,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: '#063B20',
    justifyContent: 'flex-end',
  },
  heroFallback: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  heroBadges: { position: 'absolute', top: spacing.md, left: spacing.md, flexDirection: 'row', gap: spacing.xs },
  heroCopy: { padding: spacing.lg, gap: 3 },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  resumeNote: { marginTop: -spacing.sm },
  creatorRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginTop: 4 },
  episodeCard: { paddingHorizontal: spacing.lg },
});
