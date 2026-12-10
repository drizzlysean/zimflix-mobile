import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BrandLoader, BrandMark } from '@/components/brand/brand-mark';
import { useMotionPreference } from '@/hooks/use-haptics';
import { useNetworkStatus } from '@/hooks/use-network-status';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import { AppText } from './app-text';
import { Button } from './button';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  body,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  compact = false,
  showMark = false,
  style,
}: {
  icon?: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  compact?: boolean;
  showMark?: boolean;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.empty,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          paddingVertical: compact ? spacing.xl : spacing.xxl,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.emptyIcon,
          {
            backgroundColor: theme.colors.primarySoft,
            borderColor: theme.colors.border,
            width: compact ? 52 : 64,
            height: compact ? 52 : 64,
            borderRadius: compact ? 18 : 22,
          },
        ]}
      >
        {showMark ? <BrandMark size={compact ? 25 : 31} /> : <Ionicons name={icon} size={compact ? 23 : 28} color={theme.colors.primary} />}
      </View>
      <AppText variant={compact ? 'title' : 'h3'} align="center" style={styles.emptyTitle}>
        {title}
      </AppText>
      <AppText
        variant="body"
        align="center"
        color={theme.colors.textSecondary}
        style={styles.emptyBody}
      >
        {body}
      </AppText>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="primary"
          size="sm"
          style={styles.emptyAction}
        />
      ) : null}
      {secondaryLabel && onSecondary ? (
        <Pressable
          onPress={onSecondary}
          accessibilityRole="button"
          accessibilityLabel={secondaryLabel}
          hitSlop={8}
          style={styles.secondaryAction}
        >
          <AppText variant="labelStrong" color={theme.colors.textSecondary}>
            {secondaryLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function InlineNotice({
  tone = 'info',
  title,
  body,
  actionLabel,
  onAction,
}: {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  const palette = {
    info: {
      bg: theme.colors.primarySoft,
      border: theme.colors.border,
      fg: theme.colors.primary,
      icon: 'information-circle-outline' as IconName,
    },
    warning: {
      bg: theme.colors.warningSoft,
      border: theme.colors.border,
      fg: theme.colors.warning,
      icon: 'alert-circle-outline' as IconName,
    },
    error: {
      bg: theme.colors.dangerSoft,
      border: theme.colors.border,
      fg: theme.colors.danger,
      icon: 'warning-outline' as IconName,
    },
    success: {
      bg: theme.colors.successSoft,
      border: theme.colors.border,
      fg: theme.colors.success,
      icon: 'checkmark-circle-outline' as IconName,
    },
  }[tone];

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={tone === 'error' ? 'polite' : undefined}
      style={[styles.notice, { backgroundColor: palette.bg, borderColor: palette.border }]}
    >
      <Ionicons name={palette.icon} size={20} color={palette.fg} style={styles.noticeIcon} />
      <View style={styles.noticeCopy}>
        {title ? (
          <AppText variant="labelStrong" color={palette.fg}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {body}
        </AppText>
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} hitSlop={8} style={styles.noticeAction}>
            <AppText variant="labelStrong" color={palette.fg}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function OfflineBanner() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { isOffline } = useNetworkStatus();

  if (!isOffline) return null;

  return (
    <View
      accessibilityRole="alert"
      style={[styles.offline, { backgroundColor: theme.colors.warningSoft }]}
    >
      <Ionicons name="cloud-offline-outline" size={15} color={theme.colors.warning} />
      <AppText variant="caption" color={theme.colors.warning}>
        {t('common.offline')}
      </AppText>
    </View>
  );
}

export function Skeleton({
  width = '100%',
  height = 16,
  radiusValue = radius.sm,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  radiusValue?: number;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  const reduceMotion = useMotionPreference();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = reduceMotion
      ? 0.55
      : withRepeat(withTiming(0.9, { duration: 900 }), -1, true);
  }, [opacity, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radiusValue, backgroundColor: theme.colors.surfaceMuted },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function FadeIn({
  children,
  delay = 0,
  distance = 14,
  style,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  style?: ViewStyle;
}) {
  const reduceMotion = useMotionPreference();
  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInDown.duration(480).delay(delay)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function FullScreenLoader({ label }: { label?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.fullLoader, { backgroundColor: theme.colors.background }]}>
      <BrandLoader size={56} label={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  emptyIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    marginBottom: spacing.xs,
  },
  emptyBody: {
    maxWidth: 340,
  },
  emptyAction: {
    marginTop: spacing.lg,
  },
  secondaryAction: {
    marginTop: spacing.md,
    padding: 4,
  },
  notice: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  noticeIcon: {
    marginTop: 1,
  },
  noticeCopy: {
    flex: 1,
    gap: 3,
  },
  noticeAction: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
  },
  fullLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
