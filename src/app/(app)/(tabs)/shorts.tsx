/* eslint-disable react-hooks/immutability -- the expo-video player is mutable by design (muted). */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { VideoView, useVideoPlayer, type VideoPlayer } from 'expo-video';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BrandMark } from '@/components/brand/brand-mark';
import { Avatar } from '@/components/ui/controls';
import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { formatCount } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchShorts } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { Short as ShortItem } from '@/types/content';

function ShortPlayer({ item, active }: { item: ShortItem; active: boolean }) {
  const [muted, setMuted] = useState(true);
  const player: VideoPlayer = useVideoPlayer(item.videoUrl ?? null, (p) => {
    p.loop = true;
    p.muted = true;
  });

  return (
    <View style={styles.playerWrap}>
      {item.videoUrl ? (
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} surfaceType="textureView" />
      ) : item.thumbnailUrl ? (
        <Image source={{ uri: item.thumbnailUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <View style={styles.fallback}>
          <BrandMark size={72} />
          <AppText variant="caption" color="rgba(255,255,255,0.7)">
            No video attached
          </AppText>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={muted ? 'Unmute' : 'Mute'}
        onPress={() => {
          player.muted = !muted;
          setMuted(!muted);
        }}
        style={styles.muteButton}
      >
        <Ionicons name={muted ? 'volume-mute-outline' : 'volume-high-outline'} size={16} color="#FFFFFF" />
      </Pressable>
      <PlayWhenActive player={player} active={active} hasSource={Boolean(item.videoUrl)} />
    </View>
  );
}

function PlayWhenActive({ player, active, hasSource }: { player: VideoPlayer; active: boolean; hasSource: boolean }) {
  const wasActive = useRef(false);

  useEffect(() => {
    if (active && !wasActive.current && hasSource) {
      wasActive.current = true;
      try {
        player.play();
      } catch {
        // Player not ready yet.
      }
    }
    if (!active && wasActive.current) {
      wasActive.current = false;
      try {
        player.pause();
      } catch {
        // ignore
      }
    }
  }, [active, hasSource, player]);

  return null;
}

export default function ShortsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { height } = useWindowDimensions();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const toggleBlocked = useAppStore((s) => s.toggleBlockedAccount);
  const blocked = useAppStore((s) => s.blockedAccounts);

  const query = useQuery({
    queryKey: ['shorts'],
    queryFn: () => fetchShorts(20),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const shorts = (query.data ?? []).filter((s) => !s.creator?.id || !blocked.includes(s.creator.id));

  const onScrollEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const page = Math.round(y / Math.max(1, height));
    setActiveIndex(page);
  }, [height]);

  if (!isSupabaseConfigured && !query.isLoading) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          showMark
          title={t('shorts.empty.title')}
          body={`${t('shorts.empty.body')} In local preview mode there is no catalogue backend connected, so the feed stays empty rather than showing invented creators.`}
          actionLabel={t('shorts.openStudio')}
          onAction={() => router.push('/(app)/creator')}
          secondaryLabel="Go to Home"
          onSecondary={() => router.replace('/(app)/(tabs)')}
        />
      </View>
    );
  }

  if (query.isLoading) {
    return (
      <View style={styles.emptyWrap}>
        <AppText variant="body" color={theme.colors.textMuted}>
          {t('common.loading')}
        </AppText>
      </View>
    );
  }

  if (shorts.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          showMark
          title={t('shorts.empty.title')}
          body={t('shorts.empty.body')}
          actionLabel={t('shorts.openStudio')}
          onAction={() => router.push('/(app)/creator')}
          secondaryLabel="Go to Home"
          onSecondary={() => router.replace('/(app)/(tabs)')}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <FlatList
        data={shorts}
        keyExtractor={(item) => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item, index }) => {
          const liked = likedIds[item.id] ?? item.viewerHasLiked ?? false;
          const likeCount = item.likeCount + (liked && !item.viewerHasLiked ? 1 : 0);
          return (
            <View style={[styles.page, { height }]}>
              <ShortPlayer item={item} active={index === activeIndex} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.gradient} />
              <View style={styles.overlay}>
                <View style={styles.creatorRow}>
                  <Avatar name={item.creator?.name} uri={item.creator?.avatarUrl} size={40} ring />
                  <View style={styles.creatorCopy}>
                    <AppText variant="labelStrong" color="#FFFFFF" numberOfLines={1}>
                      {item.creator?.name ?? 'Creator'} {item.creator?.verified ? '✓' : ''}
                    </AppText>
                    <AppText variant="caption" color="rgba(255,255,255,0.7)" numberOfLines={1}>
                      {item.creator?.handle ? `@${item.creator.handle}` : 'Zimflix creator'}
                    </AppText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={item.viewerFollowsCreator ? 'Following' : 'Follow'}
                    style={[styles.followButton, item.viewerFollowsCreator && styles.followingButton]}
                    onPress={() => undefined}
                  >
                    <AppText variant="labelStrong" color={item.viewerFollowsCreator ? '#FFFFFF' : '#052514'}>
                      {item.viewerFollowsCreator ? 'Following' : 'Follow'}
                    </AppText>
                  </Pressable>
                </View>

                {item.caption ? (
                  <AppText variant="body" color="#FFFFFF" numberOfLines={3} style={styles.caption}>
                    {item.caption}
                  </AppText>
                ) : null}

                <View style={styles.sideActions}>
                  <SideAction
                    icon={liked ? 'heart' : 'heart-outline'}
                    label={formatCount(likeCount)}
                    active={liked}
                    onPress={() =>
                      setLikedIds((prev) => ({ ...prev, [item.id]: !liked }))
                    }
                  />
                  <SideAction
                    icon="chatbubble-outline"
                    label={formatCount(item.commentCount)}
                    onPress={() => undefined}
                  />
                  <SideAction icon="share-outline" label="Share" onPress={() => undefined} />
                  <SideAction
                    icon="ellipsis-horizontal"
                    label="More"
                    onPress={() => {
                      if (item.creator?.id) toggleBlocked(item.creator.id);
                    }}
                  />
                </View>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.topBar}>
        <AppText variant="h2" color="#FFFFFF">
          Shorts
        </AppText>
        <IconButton icon="search-outline" label="Search" variant="dark" onPress={() => router.push('/(app)/(tabs)/discover')} />
      </View>
      {query.isError ? (
        <View style={styles.errorBar}>
          <InlineNotice tone="error" body="Shorts could not be loaded. Check your connection and try again." />
        </View>
      ) : null}
    </View>
  );
}

function SideAction({
  icon,
  label,
  onPress,
  active = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.sideAction}>
      <View style={[styles.sideCircle, active && { backgroundColor: '#D71920' }]}>
        <Ionicons name={icon} size={22} color="#FFFFFF" />
      </View>
      <AppText variant="monoSmall" color="#FFFFFF">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  emptyWrap: { flex: 1, padding: spacing.lg, justifyContent: 'center' },
  page: { width: '100%' },
  playerWrap: { ...StyleSheet.absoluteFill, backgroundColor: '#000000' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  muteButton: {
    position: 'absolute',
    top: 64,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: { ...StyleSheet.absoluteFill },
  overlay: { position: 'absolute', left: 0, right: 84, bottom: 110, paddingHorizontal: spacing.lg, gap: spacing.sm },
  creatorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  creatorCopy: { flex: 1, gap: 0 },
  followButton: {
    backgroundColor: '#75F044',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  followingButton: { backgroundColor: 'rgba(255,255,255,0.25)' },
  caption: { maxWidth: 300 },
  sideActions: { position: 'absolute', right: -68, bottom: 0, gap: spacing.lg, alignItems: 'center' },
  sideAction: { alignItems: 'center', gap: 4 },
  sideCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 44,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorBar: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 100 },
});
