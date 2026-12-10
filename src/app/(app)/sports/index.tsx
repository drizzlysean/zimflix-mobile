import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { ChannelCard, WideCard } from '@/components/ui/cards';
import { Chip, HorizontalChips } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, PageHeader, Screen, ScreenScroll, SectionHeader } from '@/components/ui/screen';
import { SPORTS_CATEGORIES } from '@/data/catalogue';
import { formatDuration, formatRelativeDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchSportsVideos } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function SportsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [category, setCategory] = useState('all');

  const sportsQuery = useQuery({
    queryKey: ['sports-videos'],
    queryFn: () => fetchSportsVideos(24),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const videos = useMemo(() => {
    const list = sportsQuery.data ?? [];
    if (category === 'all') return list;
    return list.filter((v) => (v.category ?? '').toLowerCase().includes(category.replace('-', ' ')) || (v.category ?? '').toLowerCase() === category);
  }, [sportsQuery.data, category]);

  const open = (id: string, streamUrl?: string, title?: string, thumbnailUrl?: string) => {
    if (!streamUrl) return;
    router.push({
      pathname: '/player',
      params: {
        url: streamUrl,
        title: title ?? 'Sports video',
        poster: thumbnailUrl ?? '',
        contentId: id,
        titleId: id,
        kind: 'sport',
      },
    });
  };

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('sports.title')}
        eyebrow={t('sports.subtitle')}
        right={<IconButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/(app)/notifications')} />}
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={[styles.liveNote, { backgroundColor: theme.colors.warningSoft, borderColor: theme.colors.border }]}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.warning} />
          <AppText variant="caption" color={theme.colors.textSecondary} style={styles.liveNoteText}>
            {t('sports.liveNote')}
          </AppText>
          <Badge label="RECORDED ONLY" tone="gold" />
        </View>

        <HorizontalChips>
          <Chip label={t('common.all')} selected={category === 'all'} onPress={() => setCategory('all')} />
          {SPORTS_CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} icon={c.icon as never} accent={c.accent} />
          ))}
        </HorizontalChips>

        <View>
          <SectionHeader eyebrow="Categories" title="Watch by format" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {SPORTS_CATEGORIES.map((c) => (
              <ChannelCard
                key={c.id}
                label={c.label}
                description="Recorded sport"
                icon={c.icon as keyof typeof Ionicons.glyphMap}
                accent={c.accent ?? theme.colors.primary}
                width={152}
                onPress={() => setCategory(c.id)}
              />
            ))}
          </ScrollView>
        </View>

        {sportsQuery.isLoading ? (
          <View style={styles.skeletons}>
            <Skeleton height={200} radiusValue={22} />
            <Skeleton height={18} width="55%" />
          </View>
        ) : sportsQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Sport could not be loaded"
            body="Check your connection and try again. Recorded sport only — Zimflix does not stream live matches at launch."
            actionLabel={t('common.retry')}
            onAction={() => void sportsQuery.refetch()}
          />
        ) : videos.length === 0 ? (
          <EmptyState
            icon="football-outline"
            title={t('sports.empty.title')}
            body={t('sports.empty.body')}
            actionLabel={category !== 'all' ? 'Clear filter' : undefined}
            onAction={() => setCategory('all')}
            secondaryLabel="Open Play"
            onSecondary={() => router.push('/(app)/play')}
          />
        ) : (
          <View>
            <SectionHeader eyebrow="Recorded" title="Latest videos" />
            <View style={styles.list}>
              {videos.map((video) => (
                <WideCard
                  key={video.id}
                  item={{
                    id: video.id,
                    title: video.title,
                    subtitle: [video.category, formatRelativeDate(video.publishedAt), video.durationSeconds ? formatDuration(video.durationSeconds) : undefined]
                      .filter(Boolean)
                      .join(' · ') || undefined,
                    imageUrl: video.thumbnailUrl,
                    badge: video.category ? video.category.toUpperCase() : 'RECORDED',
                  }}
                  onPress={() => open(video.id, video.streamUrl, video.title, video.thumbnailUrl)}
                />
              ))}
            </View>
            {videos.some((v) => v.rightsNote) ? (
              <AppText variant="caption" color={theme.colors.textMuted} style={styles.rightsNote}>
                {videos.find((v) => v.rightsNote)?.rightsNote}
              </AppText>
            ) : null}
          </View>
        )}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  liveNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
  },
  liveNoteText: { flex: 1 },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  skeletons: { gap: spacing.md },
  list: { gap: spacing.md },
  rightsNote: { marginTop: spacing.sm },
});
