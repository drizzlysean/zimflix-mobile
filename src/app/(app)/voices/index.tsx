import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { ChannelCard } from '@/components/ui/cards';
import { Chip, HorizontalChips, ListRow } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader } from '@/components/ui/screen';
import { VOICE_CATEGORIES } from '@/data/catalogue';
import { formatDuration, formatRelativeDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchPodcastEpisodes } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { PodcastEpisode } from '@/types/content';

export default function VoicesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [category, setCategory] = useState('all');

  const episodesQuery = useQuery({
    queryKey: ['podcast-episodes'],
    queryFn: () => fetchPodcastEpisodes(24),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const episodes = useMemo(() => {
    const list = episodesQuery.data ?? [];
    if (category === 'all') return list;
    return list.filter((ep) =>
      `${ep.channelName ?? ''} ${ep.title} ${ep.description ?? ''}`.toLowerCase().includes(category),
    );
  }, [episodesQuery.data, category]);

  const channels = useMemo(() => {
    const map = new Map<string, PodcastEpisode>();
    for (const ep of episodesQuery.data ?? []) {
      const key = ep.channelId ?? ep.channelName ?? ep.id;
      if (!map.has(key)) map.set(key, ep);
    }
    return [...map.values()];
  }, [episodesQuery.data]);

  const openAudio = (ep: PodcastEpisode) => {
    router.push({
      pathname: '/audio',
      params: {
        url: ep.audioUrl ?? '',
        title: ep.title,
        subtitle: ep.channelName ?? ep.hosts.join(', '),
        poster: ep.channelArtworkUrl ?? '',
      },
    });
  };

  const openVideo = (ep: PodcastEpisode) => {
    if (!ep.videoUrl) return;
    router.push({
      pathname: '/player',
      params: {
        url: ep.videoUrl,
        title: ep.title,
        subtitle: ep.channelName ?? '',
        poster: ep.channelArtworkUrl ?? '',
        contentId: ep.id,
        titleId: ep.channelId ?? ep.id,
        kind: 'video',
      },
    });
  };

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('voices.title')}
        eyebrow={t('voices.subtitle')}
        right={<IconButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/(app)/notifications')} />}
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <HorizontalChips>
          <Chip label={t('common.all')} selected={category === 'all'} onPress={() => setCategory('all')} />
          {VOICE_CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} icon={c.icon as never} />
          ))}
        </HorizontalChips>

        <View>
          <SectionHeader eyebrow="Topics" title="Browse by category" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {VOICE_CATEGORIES.map((c) => (
              <ChannelCard
                key={c.id}
                label={c.label}
                description="Voices"
                icon={c.icon as keyof typeof Ionicons.glyphMap}
                accent={theme.colors.gold}
                width={148}
                onPress={() => setCategory(c.id)}
              />
            ))}
          </ScrollView>
        </View>

        {episodesQuery.isLoading ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={84} radiusValue={16} />
            ))}
          </View>
        ) : episodesQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Voices could not be loaded"
            body="Check your connection and try again."
            actionLabel={t('common.retry')}
            onAction={() => void episodesQuery.refetch()}
          />
        ) : episodes.length === 0 ? (
          <EmptyState
            icon="mic-outline"
            title={t('voices.empty.title')}
            body={t('voices.empty.body')}
            actionLabel={category !== 'all' ? 'Clear filter' : undefined}
            onAction={() => setCategory('all')}
            secondaryLabel="Preview the player"
            onSecondary={() => router.push({ pathname: '/audio', params: { title: 'No episode selected', url: '' } })}
          />
        ) : (
          <>
            {channels.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Channels" title={t('voices.channels')} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                  {channels.map((ep) => (
                    <ChannelCard
                      key={ep.channelId ?? ep.id}
                      label={ep.channelName ?? 'Channel'}
                      description={ep.hosts[0] ? `Hosted by ${ep.hosts[0]}` : 'Podcast channel'}
                      icon="mic-outline"
                      accent={theme.colors.gold}
                      width={168}
                      onPress={() => openAudio(ep)}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <View>
              <SectionHeader eyebrow="Latest" title={t('voices.episodes')} />
              <View style={[styles.listCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                {episodes.map((ep, index) => (
                  <View key={ep.id}>
                    {index > 0 ? <View style={[styles.rowDivider, { backgroundColor: theme.colors.border }]} /> : null}
                    <View style={styles.episodeRow}>
                      <View style={[styles.artwork, { backgroundColor: theme.colors.surfaceMuted }]}>
                        {ep.channelArtworkUrl ? (
                          <Image source={{ uri: ep.channelArtworkUrl }} style={styles.artworkImage} contentFit="cover" />
                        ) : (
                          <Ionicons name="mic-outline" size={20} color={theme.colors.gold} />
                        )}
                      </View>
                      <View style={styles.episodeCopy}>
                        <AppText variant="labelStrong" numberOfLines={2}>
                          {ep.title}
                        </AppText>
                        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                          {[ep.channelName, ep.hosts[0], formatRelativeDate(ep.publishedAt), ep.durationSeconds ? formatDuration(ep.durationSeconds) : undefined]
                            .filter(Boolean)
                            .join(' · ')}
                        </AppText>
                        {ep.description ? (
                          <AppText variant="caption" color={theme.colors.textSecondary} numberOfLines={2}>
                            {ep.description}
                          </AppText>
                        ) : null}
                      </View>
                      {ep.videoUrl ? (
                        <IconButton icon="videocam-outline" label="Watch episode" variant="ghost" size={38} onPress={() => openVideo(ep)} />
                      ) : null}
                      <IconButton icon="play" label={`Listen to ${ep.title}`} variant="surface" size={40} onPress={() => openAudio(ep)} />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        <ListRow icon="people-outline" title={t('voices.hosts')} body="Host profiles appear with published channels" onPress={() => undefined} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  skeletons: { gap: spacing.sm },
  listCard: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.md },
  rowDivider: { height: StyleSheet.hairlineWidth, marginLeft: 68 },
  episodeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  artwork: { width: 54, height: 54, borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artworkImage: { width: '100%', height: '100%' },
  episodeCopy: { flex: 1, gap: 2 },
});
