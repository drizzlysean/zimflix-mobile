import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { ChannelCard, PosterCard } from '@/components/ui/cards';
import { EmptyState, FadeIn, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, FlagRule, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { Avatar } from '@/components/ui/controls';
import { DESTINATIONS } from '@/data/catalogue';
import { useBackendHealth } from '@/hooks/use-backend-health';
import { useHaptics } from '@/hooks/use-haptics';
import { formatDate, formatRelativeDate } from '@/lib/format';
import { getGreeting, useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { fetchTitles } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t, language } = useTranslation();
  const { user } = useAuth();
  const localProfile = useAppStore((state) => state.localProfile);
  const watchProgress = useAppStore((state) => state.watchProgress);
  const watchlist = useAppStore((state) => state.watchlist);

  const health = useBackendHealth();
  const titlesQuery = useQuery({
    queryKey: ['titles', 'home'],
    queryFn: () => fetchTitles({ limit: 12 }),
    enabled: isSupabaseConfigured,
    staleTime: 2 * 60_000,
  });

  const displayName =
    localProfile.displayName ||
    (typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '') ||
    (typeof user?.user_metadata?.display_name === 'string' ? user.user_metadata.display_name : '') ||
    '';
  const continueWatching = Object.values(watchProgress).slice(0, 8);
  const healthProblem =
    health.data?.status === 'unreachable' ||
    health.data?.status === 'schema' ||
    health.data?.status === 'unconfigured' ||
    Boolean(health.error);

  const catalogueTitles = titlesQuery.data ?? [];

  return (
    <Screen edges={['top']}>
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <View style={styles.greeting}>
            <AppText variant="eyebrow" color={theme.colors.textMuted}>
              {formatDate(new Date().toISOString())}
            </AppText>
            <AppText variant="h2" numberOfLines={1}>
              {displayName.trim()
                ? `${getGreeting(language)}, ${displayName.trim().split(' ')[0]}`
                : getGreeting(language)}
            </AppText>
          </View>
          <View style={styles.topActions}>
            {healthProblem ? (
              <View
                style={[
                  styles.previewChip,
                  { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
                ]}
              >
                <View style={[styles.previewDot, { backgroundColor: theme.colors.warning }]} />
                <AppText variant="monoSmall" color={theme.colors.textMuted}>
                  PREVIEW
                </AppText>
              </View>
            ) : null}
            <IconButton
              icon="notifications-outline"
              label="Notifications"
              variant="surface"
              onPress={() => router.push('/(app)/notifications')}
            />
            <Avatar
              name={displayName}
              size={42}
              ring
              uri={localProfile.avatarUri}
            />
          </View>
        </View>

        <FadeIn>
          <LinearGradient
            colors={
              theme.scheme === 'dark'
                ? ['#0C4A2A', '#063B20', '#03180C']
                : ['#0B4A28', '#063B20', '#032113']
            }
            locations={[0, 0.58, 1]}
            style={styles.hero}
          >
            <View pointerEvents="none" style={styles.heroRing} />
            <View pointerEvents="none" style={styles.heroRingSmall} />
            <View style={styles.heroTop}>
              <Badge label={t('home.eyebrow')} tone="gold" />
              <BrandMark size={34} />
            </View>
            <AppText variant="h1" color="#FFFFFF" style={styles.heroTitle}>
              {t('home.hero.title')}
            </AppText>
            <AppText variant="body" color="rgba(243,247,241,0.78)" style={styles.heroBody}>
              {t('home.hero.body')}
            </AppText>
            <View style={styles.heroActions}>
              <Button
                label={t('home.hero.primary')}
                variant="primary"
                size="sm"
                iconRight="arrow-forward"
                onPress={() => router.push('/(app)/(tabs)/discover')}
              />
              <Button
                label={t('home.hero.secondary')}
                variant="ghost"
                size="sm"
                onPress={() => router.push('/(app)/(tabs)/study')}
              />
            </View>
            <View style={styles.heroFlag}>
              <FlagRule height={3} />
            </View>
          </LinearGradient>
        </FadeIn>

        {health.data?.status === 'unreachable' ? (
          <InlineNotice
            tone="warning"
            title="Catalogue backend unreachable"
            body="The configured Supabase host did not answer. Every screen stays navigable; published titles will load once the project is active."
            actionLabel="Backend details"
            onAction={() => router.push('/(app)/settings/about')}
          />
        ) : null}

        <View>
          <SectionHeader
            eyebrow="Destinations"
            title={t('home.shortcuts')}
            actionLabel={t('common.seeAll')}
            onAction={() => router.push('/(app)/(tabs)/discover')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.channelRow}
          >
            {DESTINATIONS.map((destination) => (
              <ChannelCard
                key={destination.id}
                label={destination.label}
                description={destination.description}
                icon={destination.icon as keyof typeof Ionicons.glyphMap}
                accent={destination.accent}
                badge={destination.badge}
                onPress={() => router.push(destination.href as never)}
              />
            ))}
          </ScrollView>
        </View>

        {continueWatching.length > 0 ? (
          <View>
            <SectionHeader
              eyebrow="On this device"
              title={t('home.continueWatching')}
              actionLabel={t('common.seeAll')}
              onAction={() => router.push('/(app)/library')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.posterRow}
            >
              {continueWatching.map((item) => (
                <PosterCard
                  key={item.contentId}
                  item={{
                    id: item.contentId,
                    title: item.title,
                    subtitle: item.episodeLabel ?? formatRelativeDate(item.updatedAt),
                    imageUrl: item.posterUrl,
                    progress:
                      item.durationSeconds > 0
                        ? (item.positionSeconds / item.durationSeconds) * 100
                        : 0,
                  }}
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/play/[id]',
                      params: { id: item.titleId, episodeId: item.episodeId ?? '' },
                    })
                  }
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {watchlist.length > 0 ? (
          <View>
            <SectionHeader
              eyebrow="Saved"
              title={t('watchlist.title')}
              actionLabel={t('common.seeAll')}
              onAction={() => router.push('/(app)/watchlist')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.posterRow}
            >
              {watchlist.slice(0, 8).map((item) => (
                <PosterCard
                  key={item.titleId}
                  item={{
                    id: item.titleId,
                    title: item.title,
                    subtitle: item.meta,
                    imageUrl: item.posterUrl,
                  }}
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/play/[id]',
                      params: { id: item.titleId },
                    })
                  }
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View>
          <SectionHeader
            eyebrow={t('home.catalogue.eyebrow')}
            title={t('home.catalogue.title')}
            actionLabel={t('home.catalogue.cta')}
            onAction={() => router.push('/(app)/(tabs)/discover')}
          />
          {titlesQuery.isLoading ? (
            <View style={styles.skeletonRow}>
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} width={142} height={209} />
              ))}
            </View>
          ) : catalogueTitles.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.posterRow}
            >
              {catalogueTitles.map((title) => (
                <PosterCard
                  key={title.id}
                  item={{
                    id: title.id,
                    title: title.title,
                    subtitle: title.releaseYear ? String(title.releaseYear) : undefined,
                    imageUrl: title.posterUrl,
                    badge: title.kind === 'series' ? 'Series' : undefined,
                  }}
                  onPress={() =>
                    router.push({ pathname: '/(app)/play/[id]', params: { id: title.id } })
                  }
                />
              ))}
            </ScrollView>
          ) : (
            <EmptyState
              showMark
              title={t('home.catalogue.title')}
              body={
                isSupabaseConfigured
                  ? t('home.catalogue.body')
                  : 'No catalogue backend is connected to this build. Published titles will appear here once the Supabase project is active — nothing is mocked.'
              }
              actionLabel={t('home.catalogue.cta')}
              onAction={() => router.push('/(app)/(tabs)/discover')}
            />
          )}
        </View>

        <View>
          <SectionHeader eyebrow="Learning" title={t('home.study')} />
          <View style={styles.studyRow}>
            <PressableCard
              onPress={() => router.push('/(app)/(tabs)/study')}
              style={{ flex: 1 }}
              accessibilityLabel="Open ZIMSEC study pathways"
            >
              <SurfaceCard style={styles.studyCard}>
                <View style={[styles.studyBadge, { backgroundColor: theme.colors.goldSoft }]}>
                  <AppText variant="monoSmall" color={theme.colors.goldText}>
                    ZIMSEC
                  </AppText>
                </View>
                <AppText variant="title">O-Level & A-Level</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Curriculum-led pathways
                </AppText>
              </SurfaceCard>
            </PressableCard>
            <PressableCard
              onPress={() => router.push('/(app)/(tabs)/study')}
              style={{ flex: 1 }}
              accessibilityLabel="Open Cambridge study pathways"
            >
              <SurfaceCard style={styles.studyCard}>
                <View style={[styles.studyBadge, { backgroundColor: theme.colors.primarySoft }]}>
                  <AppText variant="monoSmall" color={theme.colors.primary}>
                    CAMBRIDGE
                  </AppText>
                </View>
                <AppText variant="title">IGCSE, AS & A Level</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Subject pathways
                </AppText>
              </SurfaceCard>
            </PressableCard>
          </View>
        </View>

        <SurfaceCard style={styles.creatorCard} padded={false}>
          <LinearGradient
            colors={
              theme.scheme === 'dark'
                ? ['rgba(212,175,55,0.16)', 'rgba(212,175,55,0.02)']
                : ['rgba(212,175,55,0.18)', 'rgba(255,255,255,0)']
            }
            style={styles.creatorGradient}
          />
          <View style={styles.creatorCopy}>
            <AppText variant="eyebrow" color={theme.colors.goldText}>
              {t('home.creatorCta')}
            </AppText>
            <AppText variant="h3">{t('home.creatorCta')}</AppText>
            <AppText variant="caption" color={theme.colors.textSecondary}>
              {t('home.creatorCtaBody')}
            </AppText>
            <Button
              label={t('dest.creator')}
              size="sm"
              variant="gold"
              icon="sparkles-outline"
              onPress={() => router.push('/(app)/creator')}
              style={styles.creatorButton}
            />
          </View>
          <View style={styles.creatorMark}>
            <BrandMark size={38} />
          </View>
        </SurfaceCard>

        <View style={styles.footer}>
          <FlagRule height={3} />
          <AppText variant="caption" color={theme.colors.textMuted} align="center">
            Zimflix is pre-launch. Streaming, monetisation, marketplace checkout, creator payouts and
            data zero-rating are not available yet. {t('home.liveNote')}
          </AppText>
          <AppText variant="monoSmall" color={theme.colors.textMuted} align="center">
            BUILT IN ZIMBABWE · v0.1.0
          </AppText>
        </View>
      </ScreenScroll>
    </Screen>
  );
}

function PressableCard({
  children,
  onPress,
  style,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: { flex: number };
  accessibilityLabel: string;
}) {
  const haptics = useHaptics();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [style, { opacity: pressed ? 0.82 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.sm },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  greeting: { flex: 1, gap: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  previewDot: { width: 5, height: 5, borderRadius: 3 },
  hero: {
    borderRadius: radius.xxl,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: spacing.sm,
  },
  heroRing: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    top: -110,
    right: -80,
  },
  heroRingSmall: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: 'rgba(117,240,68,0.18)',
    bottom: -70,
    left: -40,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  heroTitle: { fontSize: 32, lineHeight: 35, letterSpacing: -1.4 },
  heroBody: { maxWidth: 420 },
  heroActions: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  heroFlag: { marginTop: spacing.md, marginHorizontal: -spacing.lg, marginBottom: -spacing.lg },
  channelRow: { gap: spacing.sm, paddingRight: spacing.lg },
  posterRow: { gap: spacing.sm, paddingRight: spacing.lg },
  skeletonRow: { flexDirection: 'row', gap: spacing.sm },
  studyRow: { flexDirection: 'row', gap: spacing.sm },
  studyCard: { gap: 3, minHeight: 116, justifyContent: 'center' },
  studyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    marginBottom: spacing.xs,
  },
  creatorCard: {
    flexDirection: 'row',
    overflow: 'hidden',
    padding: spacing.lg,
    gap: spacing.md,
  },
  creatorGradient: { ...StyleSheet.absoluteFill },
  creatorCopy: { flex: 1, gap: 4 },
  creatorButton: { alignSelf: 'flex-start', marginTop: spacing.sm },
  creatorMark: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.24)',
  },
  footer: { gap: spacing.sm, marginTop: spacing.sm },
});
