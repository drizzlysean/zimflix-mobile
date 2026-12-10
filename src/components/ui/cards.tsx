import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BrandMark } from '@/components/brand/brand-mark';
import { useHaptics } from '@/hooks/use-haptics';
import { useTheme } from '@/theme/theme-provider';
import { brand, radius, spacing } from '@/theme/tokens';
import { AppText } from './app-text';
import { ProgressBar } from './controls';

export type PosterItem = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  badge?: string;
  progress?: number;
};

export function PosterCard({
  item,
  width = 142,
  onPress,
  aspectRatio = 0.68,
}: {
  item: PosterItem;
  width?: number;
  onPress?: () => void;
  aspectRatio?: number;
}) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${item.subtitle ? `, ${item.subtitle}` : ''}`}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.82 : 1 }]}
    >
      <View
        style={[
          styles.poster,
          {
            width,
            height: width / aspectRatio,
            backgroundColor: theme.colors.surfaceMuted,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={180}
            accessibilityLabel={`${item.title} poster`}
          />
        ) : (
          <View style={styles.posterFallback}>
            <View style={styles.posterRing} />
            <BrandMark size={34} />
            <AppText
              variant="caption"
              color={theme.colors.textMuted}
              align="center"
              numberOfLines={2}
              style={styles.posterFallbackText}
            >
              No artwork
            </AppText>
          </View>
        )}
        {item.badge ? (
          <View style={[styles.posterBadge, { backgroundColor: theme.colors.surface }]}>
            <AppText variant="monoSmall" color={theme.colors.text}>
              {item.badge}
            </AppText>
          </View>
        ) : null}
        {typeof item.progress === 'number' && item.progress > 0 ? (
          <View style={styles.posterProgress}>
            <ProgressBar
              progress={item.progress}
              height={3}
              accent={brand.lime}
            />
          </View>
        ) : null}
      </View>
      <AppText variant="labelStrong" numberOfLines={2} style={styles.posterTitle}>
        {item.title}
      </AppText>
      {item.subtitle ? (
        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
          {item.subtitle}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export function WideCard({
  item,
  onPress,
  width,
  style,
}: {
  item: PosterItem;
  onPress?: () => void;
  width?: number;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${item.subtitle ? `, ${item.subtitle}` : ''}`}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.85 : 1 }, style]}
    >
      <View
        style={[
          styles.wide,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <View style={styles.wideFallback}>
            <BrandMark size={30} />
            <AppText variant="caption" color={theme.colors.textMuted}>
              No artwork
            </AppText>
          </View>
        )}
        <LinearGradient
          colors={['rgba(3,10,6,0)', 'rgba(3,10,6,0.82)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.wideCopy}>
          <AppText variant="title" color="#FFFFFF" numberOfLines={2}>
            {item.title}
          </AppText>
          {item.subtitle ? (
            <AppText variant="caption" color="rgba(255,255,255,0.72)" numberOfLines={1}>
              {item.subtitle}
            </AppText>
          ) : null}
        </View>
        {item.badge ? (
          <View style={styles.wideBadge}>
            <AppText variant="monoSmall" color="#FFFFFF">
              {item.badge}
            </AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export function ChannelCard({
  label,
  description,
  icon,
  accent,
  onPress,
  badge,
  width = 156,
}: {
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  onPress?: () => void;
  badge?: string;
  width?: number;
}) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${description}`}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.85 : 1 }]}
    >
      <View
        style={[
          styles.channel,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={[styles.channelGlow, { backgroundColor: `${accent}18` }]} />
        <View style={styles.channelTop}>
          <View style={[styles.channelIcon, { backgroundColor: `${accent}22` }]}>
            <Ionicons name={icon} size={19} color={accent} />
          </View>
          <Ionicons name="arrow-up-outline" size={16} color={theme.colors.textMuted} style={styles.channelArrow} />
        </View>
        <View style={styles.channelCopy}>
          <AppText variant="title">{label}</AppText>
          <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
            {description}
          </AppText>
        </View>
        {badge ? (
          <View style={[styles.channelBadge, { backgroundColor: theme.colors.surfaceMuted }]}>
            <AppText variant="monoSmall" color={theme.colors.textSecondary}>
              {badge}
            </AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export function EpisodeRow({
  index,
  title,
  subtitle,
  duration,
  onPress,
  locked,
  progress,
}: {
  index: number;
  title: string;
  subtitle?: string;
  duration?: string;
  onPress?: () => void;
  locked?: boolean;
  progress?: number;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}${duration ? `, ${duration}` : ''}`}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.episode,
        {
          borderBottomColor: theme.colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <AppText variant="monoSmall" color={theme.colors.textMuted} style={styles.episodeIndex}>
        {String(index).padStart(2, '0')}
      </AppText>
      <View style={styles.episodeCopy}>
        <AppText variant="labelStrong" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
        {typeof progress === 'number' && progress > 0 ? (
          <ProgressBar progress={progress} height={2} style={styles.episodeProgress} />
        ) : null}
      </View>
      {duration ? (
        <AppText variant="monoSmall" color={theme.colors.textMuted}>
          {duration}
        </AppText>
      ) : null}
      <Ionicons
        name={locked ? 'lock-closed-outline' : 'play-circle-outline'}
        size={22}
        color={locked ? theme.colors.textMuted : theme.colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  poster: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
  },
  posterFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: spacing.sm,
  },
  posterRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: 'rgba(168,195,176,0.2)',
  },
  posterFallbackText: {
    marginTop: 2,
  },
  posterBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  posterProgress: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
  },
  posterTitle: {
    marginTop: 9,
  },
  wide: {
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  wideFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  wideCopy: {
    padding: spacing.md,
    gap: 2,
  },
  wideBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  channel: {
    height: 132,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  channelGlow: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    right: -38,
    top: -42,
  },
  channelTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  channelIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelArrow: {
    transform: [{ rotate: '45deg' }],
  },
  channelCopy: {
    gap: 2,
  },
  channelBadge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  episode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  episodeIndex: {
    width: 22,
  },
  episodeCopy: {
    flex: 1,
    gap: 2,
  },
  episodeProgress: {
    marginTop: 5,
  },
});
