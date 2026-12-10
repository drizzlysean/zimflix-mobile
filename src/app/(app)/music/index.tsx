import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { ChannelCard } from '@/components/ui/cards';
import { Chip, HorizontalChips, ListRow, SearchField } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader } from '@/components/ui/screen';
import { MUSIC_GENRES } from '@/data/catalogue';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchMusicTracks } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { MusicTrack } from '@/types/content';

export default function MusicScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [genre, setGenre] = useState('all');
  const [query, setQuery] = useState('');

  const tracksQuery = useQuery({
    queryKey: ['music-tracks'],
    queryFn: () => fetchMusicTracks(24),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const tracks = useMemo(() => {
    let list = tracksQuery.data ?? [];
    if (genre !== 'all') list = list.filter((track) => track.genres.includes(genre));
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (track) =>
          track.title.toLowerCase().includes(q) ||
          track.artist?.name.toLowerCase().includes(q) ||
          track.genres.some((g) => g.includes(q)),
      );
    }
    return list;
  }, [tracksQuery.data, genre, query]);

  const openTrack = (track: MusicTrack) => {
    router.push({
      pathname: '/audio',
      params: {
        url: track.audioUrl ?? '',
        title: track.title,
        subtitle: track.artist?.name ?? track.albumTitle ?? '',
        poster: track.artworkUrl ?? '',
      },
    });
  };

  const openVideo = (track: MusicTrack) => {
    if (!track.videoUrl) return;
    router.push({
      pathname: '/player',
      params: {
        url: track.videoUrl,
        title: track.title,
        subtitle: track.artist?.name ?? '',
        poster: track.artworkUrl ?? '',
        contentId: track.id,
        titleId: track.id,
        kind: 'music_video',
      },
    });
  };

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('music.title')}
        eyebrow={t('music.subtitle')}
        right={<IconButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/(app)/notifications')} />}
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search artists, tracks, albums" />

        <HorizontalChips>
          <Chip label={t('common.all')} selected={genre === 'all'} onPress={() => setGenre('all')} />
          {MUSIC_GENRES.map((g) => (
            <Chip key={g.id} label={g.label} selected={genre === g.id} onPress={() => setGenre(g.id)} icon={g.icon as never} accent={g.accent} />
          ))}
        </HorizontalChips>

        <View>
          <SectionHeader eyebrow="Sound of Zimbabwe" title={t('music.genres')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {MUSIC_GENRES.slice(0, 6).map((g) => (
              <ChannelCard
                key={g.id}
                label={g.label}
                description="Genre"
                icon={g.icon as keyof typeof Ionicons.glyphMap}
                accent={g.accent ?? theme.colors.primary}
                width={148}
                onPress={() => setGenre(g.id)}
              />
            ))}
          </ScrollView>
        </View>

        {tracksQuery.isLoading ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={68} radiusValue={16} />
            ))}
          </View>
        ) : tracksQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Music could not be loaded"
            body="Check your connection and try again. The player below stays ready for authorised tracks."
            actionLabel={t('common.retry')}
            onAction={() => void tracksQuery.refetch()}
          />
        ) : tracks.length === 0 ? (
          <EmptyState
            icon="musical-notes-outline"
            title={t('music.empty.title')}
            body={t('music.empty.body')}
            actionLabel={genre !== 'all' || query ? 'Clear filters' : undefined}
            onAction={() => {
              setGenre('all');
              setQuery('');
            }}
            secondaryLabel="Preview the player"
            onSecondary={() =>
              router.push({ pathname: '/audio', params: { title: 'No track selected', url: '' } })
            }
          />
        ) : (
          <View>
            <SectionHeader eyebrow="Catalogue" title={t('music.tracks')} />
            <View style={[styles.listCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              {tracks.map((track, index) => (
                <View key={track.id}>
                  {index > 0 ? <View style={[styles.rowDivider, { backgroundColor: theme.colors.border }]} /> : null}
                  <View style={styles.trackRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Play ${track.title}`}
                      onPress={() => openTrack(track)}
                      style={[styles.artwork, { backgroundColor: theme.colors.surfaceMuted }]}
                    >
                      {track.artworkUrl ? (
                        <Image source={{ uri: track.artworkUrl }} style={styles.artworkImage} contentFit="cover" />
                      ) : (
                        <Ionicons name="musical-note-outline" size={20} color={theme.colors.primary} />
                      )}
                    </Pressable>
                    <View style={styles.trackCopy}>
                      <AppText variant="labelStrong" numberOfLines={1}>
                        {track.title}
                      </AppText>
                      <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                        {track.artist?.name ?? 'Zimflix artist'}
                        {track.durationSeconds ? ` · ${formatDuration(track.durationSeconds)}` : ''}
                      </AppText>
                    </View>
                    {track.videoUrl ? (
                      <IconButton icon="videocam-outline" label="Watch music video" variant="ghost" size={38} onPress={() => openVideo(track)} />
                    ) : null}
                    <IconButton icon={track.audioUrl ? 'play' : 'play-outline'} label={`Play ${track.title}`} variant="surface" size={40} onPress={() => openTrack(track)} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <ListRow
          icon="disc-outline"
          title={t('music.albums')}
          body="Albums appear when artists publish them"
          onPress={() => setGenre('all')}
        />
        <ListRow
          icon="list-outline"
          title={t('music.playlists')}
          body="Curated playlists are in development"
          onPress={() => undefined}
        />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  skeletons: { gap: spacing.sm },
  listCard: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.md },
  rowDivider: { height: StyleSheet.hairlineWidth, marginLeft: 64 },
  trackRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  artwork: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artworkImage: { width: '100%', height: '100%' },
  trackCopy: { flex: 1, gap: 1 },
});
