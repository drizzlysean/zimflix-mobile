import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { IconButton } from '@/components/ui/button';
import { WideCard } from '@/components/ui/cards';
import { Chip, HorizontalChips, SearchField } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader } from '@/components/ui/screen';
import { PLAY_GENRES } from '@/data/catalogue';
import { useTranslation } from '@/lib/i18n';
import { formatRelativeDate } from '@/lib/format';
import { fetchTitles } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { spacing } from '@/theme/tokens';

export default function PlayIndexScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ genre?: string }>();
  const [genre, setGenre] = useState(params.genre ?? 'all');
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');

  const titlesQuery = useQuery({
    queryKey: ['play-titles', genre, submitted],
    queryFn: () =>
      fetchTitles({
        genre: genre === 'all' ? undefined : genre,
        search: submitted || undefined,
        limit: 24,
      }),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const titles = titlesQuery.data ?? [];
  const featured = titles[0];
  const rest = titles.slice(1);

  const subtitleFor = (title: (typeof titles)[number]) =>
    [title.releaseYear ? String(title.releaseYear) : undefined, title.genres[0], formatRelativeDate(title.publishedAt)]
      .filter(Boolean)
      .join(' · ') || undefined;

  const emptyBody = useMemo(() => {
    if (submitted) return `Nothing published matches “${submitted}” yet. Try a genre below.`;
    if (genre !== 'all') return 'No published titles in this genre yet. Zimflix shows a real catalogue only — never invented films.';
    if (!isSupabaseConfigured) return 'No catalogue backend is connected to this build. Published films and series will appear here once the Supabase project is active.';
    return 'No films or series have been published yet. When publishers verify and release titles, they appear here automatically.';
  }, [submitted, genre]);

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('dest.play')}
        eyebrow="Films · Series · Documentaries"
        right={
          <IconButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/(app)/notifications')} />
        }
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SearchField
          value={query}
          onChangeText={(v) => {
            setQuery(v);
            if (!v.trim()) setSubmitted('');
          }}
          placeholder="Search Play"
          onSubmitEditing={() => setSubmitted(query.trim())}
        />

        <HorizontalChips>
          <Chip label={t('common.all')} selected={genre === 'all'} onPress={() => setGenre('all')} />
          {PLAY_GENRES.map((g) => (
            <Chip key={g.id} label={g.label} selected={genre === g.id} onPress={() => setGenre(g.id)} icon={g.icon as never} />
          ))}
        </HorizontalChips>

        {titlesQuery.isLoading ? (
          <View style={styles.skeletons}>
            <Skeleton height={210} radiusValue={22} />
            <Skeleton height={18} width="60%" />
            <Skeleton height={18} width="40%" />
          </View>
        ) : titlesQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Could not load Play"
            body="The catalogue could not be reached. Check your connection and reopen this screen."
            actionLabel={t('common.retry')}
            onAction={() => void titlesQuery.refetch()}
          />
        ) : titles.length === 0 ? (
          <EmptyState
            showMark
            title={t('home.catalogue.title')}
            body={emptyBody}
            actionLabel={submitted || genre !== 'all' ? 'Clear filters' : undefined}
            onAction={() => {
              setQuery('');
              setSubmitted('');
              setGenre('all');
            }}
            secondaryLabel="Browse Study"
            onSecondary={() => router.push('/(app)/(tabs)/study')}
          />
        ) : (
          <>
            {featured ? (
              <View>
                <SectionHeader eyebrow="Featured" title="Start here" />
                <WideCard
                  item={{
                    id: featured.id,
                    title: featured.title,
                    subtitle: subtitleFor(featured),
                    imageUrl: featured.backdropUrl ?? featured.posterUrl,
                    badge: featured.kind === 'series' ? 'Series' : 'Film',
                  }}
                  onPress={() => router.push({ pathname: '/(app)/play/[id]', params: { id: featured.id } })}
                />
              </View>
            ) : null}

            {rest.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Catalogue" title="More to watch" />
                <View style={styles.list}>
                  {rest.map((title) => (
                    <WideCard
                      key={title.id}
                      item={{
                        id: title.id,
                        title: title.title,
                        subtitle: subtitleFor(title),
                        imageUrl: title.backdropUrl ?? title.posterUrl,
                      }}
                      onPress={() => router.push({ pathname: '/(app)/play/[id]', params: { id: title.id } })}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </>
        )}

        {!isSupabaseConfigured ? (
          <InlineNotice
            tone="info"
            title="Local preview mode"
            body="Play has no connected catalogue in this build. The player, watchlist, resume and downloads are all wired and ready for real streams."
          />
        ) : null}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  skeletons: { gap: spacing.md },
  list: { gap: spacing.md },
});
