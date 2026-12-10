import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { ChannelCard, PosterCard } from '@/components/ui/cards';
import { Chip, HorizontalChips, SearchField } from '@/components/ui/controls';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { Screen, ScreenScroll } from '@/components/ui/screen';
import { CONTENT_FILTERS, DESTINATIONS, PLAY_GENRES } from '@/data/catalogue';
import { useBackendHealth } from '@/hooks/use-backend-health';
import { useTranslation } from '@/lib/i18n';
import { formatRelativeDate } from '@/lib/format';
import { fetchProducts, fetchTitles } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function DiscoverScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const health = useBackendHealth();
  const searchHistory = useAppStore((s) => s.searchHistory);
  const addSearchHistory = useAppStore((s) => s.addSearchHistory);
  const clearSearchHistory = useAppStore((s) => s.clearSearchHistory);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [submitted, setSubmitted] = useState('');

  const titlesQuery = useQuery({
    queryKey: ['discover-titles', submitted, filter],
    queryFn: () =>
      fetchTitles({
        search: submitted || undefined,
        kind: filter === 'all' || filter === 'music' || filter === 'podcast' || filter === 'sport' || filter === 'study' || filter === 'product' ? undefined : filter,
        limit: 24,
      }),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const productsQuery = useQuery({
    queryKey: ['discover-products', submitted],
    queryFn: () => fetchProducts({ search: submitted || undefined, limit: 12 }),
    enabled: isSupabaseConfigured && (filter === 'all' || filter === 'product'),
    staleTime: 60_000,
  });

  const titles = useMemo(() => {
    let list = titlesQuery.data ?? [];
    if (filter === 'music') list = list.filter((x) => x.kind === 'music_video');
    if (filter === 'sport') list = list.filter((x) => x.kind === 'sport');
    if (filter === 'study') list = list.filter((x) => x.kind === 'lesson');
    return list;
  }, [titlesQuery.data, filter]);

  const searching = submitted.trim().length > 0;
  const searchingOrFiltering = searching || filter !== 'all';
  const hasResults = titles.length > 0 || (productsQuery.data?.length ?? 0) > 0;

  const submit = () => {
    const q = query.trim();
    setSubmitted(q);
    if (q.length >= 2) addSearchHistory(q);
  };

  return (
    <Screen edges={['top']}>
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <AppText variant="eyebrow" color={theme.colors.textMuted}>
              {t('discover.subtitle')}
            </AppText>
            <AppText variant="h1">{t('discover.title')}</AppText>
          </View>
          <IconButton
            icon="notifications-outline"
            label="Notifications"
            variant="surface"
            onPress={() => router.push('/(app)/notifications')}
          />
        </View>

        <SearchField
          value={query}
          onChangeText={(v) => {
            setQuery(v);
            if (!v.trim()) setSubmitted('');
          }}
          placeholder={t('discover.searchPlaceholder')}
          onSubmitEditing={submit}
        />

        <HorizontalChips>
          {CONTENT_FILTERS.map((f) => (
            <Chip
              key={f.id}
              label={f.label}
              selected={filter === f.id}
              onPress={() => setFilter(f.id)}
            />
          ))}
        </HorizontalChips>

        {health.data?.status === 'unreachable' ? (
          <InlineNotice
            tone="warning"
            title="Catalogue backend unreachable"
            body="Search runs against the published catalogue when Supabase is active. Destinations below remain fully browsable."
          />
        ) : null}

        {searchHistory.length > 0 && !searching ? (
          <View style={styles.history}>
            <View style={styles.historyHead}>
              <AppText variant="labelStrong" color={theme.colors.textMuted}>
                {t('discover.recentSearches')}
              </AppText>
              <AppText
                variant="labelStrong"
                color={theme.colors.danger}
                onPress={clearSearchHistory}
                accessibilityRole="button"
                accessibilityLabel={t('discover.clearHistory')}
              >
                {t('discover.clearHistory')}
              </AppText>
            </View>
            <View style={styles.historyChips}>
              {searchHistory.map((h) => (
                <Chip
                  key={h.query}
                  label={h.query}
                  icon="time-outline"
                  onPress={() => {
                    setQuery(h.query);
                    setSubmitted(h.query);
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}

        {searchingOrFiltering ? (
          titlesQuery.isLoading || productsQuery.isLoading ? (
            <AppText variant="body" color={theme.colors.textMuted}>
              {t('common.loading')}
            </AppText>
          ) : !hasResults && isSupabaseConfigured ? (
            <EmptyState
              icon="search-outline"
              title={searching ? `No results for “${submitted}”` : t('discover.empty.title')}
              body={t('discover.empty.body')}
              actionLabel="Clear search"
              onAction={() => {
                setQuery('');
                setSubmitted('');
                setFilter('all');
              }}
            />
          ) : null
        ) : null}

        {!searchingOrFiltering ? (
          <>
            <View>
              <AppText variant="h3" style={styles.sectionTitle}>
                {t('discover.genres')}
              </AppText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {PLAY_GENRES.map((g) => (
                  <ChannelCard
                    key={g.id}
                    label={g.label}
                    description="Browse Play"
                    icon={g.icon as keyof typeof Ionicons.glyphMap}
                    accent={theme.colors.primary}
                    width={140}
                    onPress={() => router.push({ pathname: '/(app)/play', params: { genre: g.id } })}
                  />
                ))}
              </ScrollView>
            </View>

            <View>
              <AppText variant="h3" style={styles.sectionTitle}>
                Explore Zimflix
              </AppText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {DESTINATIONS.map((d) => (
                  <ChannelCard
                    key={d.id}
                    label={d.label}
                    description={d.description}
                    icon={d.icon as keyof typeof Ionicons.glyphMap}
                    accent={d.accent}
                    badge={d.badge}
                    onPress={() => router.push(d.href as never)}
                  />
                ))}
              </ScrollView>
            </View>
          </>
        ) : null}

        {titles.length > 0 ? (
          <View>
            <AppText variant="h3" style={styles.sectionTitle}>
              {searching ? 'Titles' : 'Published titles'}
            </AppText>
            <View style={styles.grid}>
              {titles.map((title) => (
                <PosterCard
                  key={title.id}
                  item={{
                    id: title.id,
                    title: title.title,
                    subtitle: title.releaseYear ? String(title.releaseYear) : formatRelativeDate(title.publishedAt),
                    imageUrl: title.posterUrl,
                    badge: title.kind === 'series' ? 'Series' : undefined,
                  }}
                  width={160}
                  onPress={() => router.push({ pathname: '/(app)/play/[id]', params: { id: title.id } })}
                />
              ))}
            </View>
          </View>
        ) : null}

        {(productsQuery.data?.length ?? 0) > 0 ? (
          <View>
            <AppText variant="h3" style={styles.sectionTitle}>
              Market
            </AppText>
            <View style={styles.grid}>
              {productsQuery.data!.map((p) => (
                <View key={p.id} style={styles.productCard}>
                  <View style={[styles.productArt, { backgroundColor: theme.colors.surfaceMuted }]}>
                    {p.imageUrl ? (
                      <Image source={{ uri: p.imageUrl }} style={styles.productImage} contentFit="cover" />
                    ) : (
                      <Ionicons name="bag-outline" size={28} color={theme.colors.textMuted} />
                    )}
                  </View>
                  <AppText variant="labelStrong" numberOfLines={2}>
                    {p.title}
                  </AppText>
                  <AppText variant="caption" color={theme.colors.textMuted}>
                    {p.seller?.name ?? 'Verified seller'}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {!isSupabaseConfigured ? (
          <InlineNotice
            tone="info"
            title="Local preview mode"
            body="No catalogue backend is connected to this build, so search has nothing published to search yet. Every destination above works today."
          />
        ) : null}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerCopy: { flex: 1, gap: 4 },
  history: { gap: spacing.sm },
  historyHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  sectionTitle: { marginBottom: spacing.md },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  productCard: { width: 160, gap: 3 },
  productArt: {
    width: 160,
    height: 160,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 4,
  },
  productImage: { width: '100%', height: '100%' },
});
