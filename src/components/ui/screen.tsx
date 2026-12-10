import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type ScrollViewProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';
import { brand, layout, radius, spacing } from '@/theme/tokens';
import { AppText } from './app-text';
import { IconButton } from './button';

export function Screen({
  children,
  edges = ['top'],
  style,
  background,
}: {
  children: ReactNode;
  edges?: Edge[];
  style?: ViewStyle;
  background?: string;
}) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: background ?? theme.colors.background }, style]}
    >
      {children}
    </SafeAreaView>
  );
}

export function ScreenScroll({
  children,
  contentContainerStyle,
  refreshControl,
  ...props
}: ScrollViewProps & {
  children: ReactNode;
  contentContainerStyle?: ViewStyle;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}) {
  return (
    <ScrollView
      {...props}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        {
          paddingHorizontal: layout.screenPadding,
          paddingBottom: spacing.xxxl,
        },
        contentContainerStyle,
      ]}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  );
}

export function PageHeader({
  title,
  eyebrow,
  right,
  onBack,
  bordered = false,
}: {
  title?: string;
  eyebrow?: string;
  right?: ReactNode;
  onBack?: () => void;
  bordered?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View
      style={[
        styles.pageHeader,
        bordered && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <IconButton
        icon="chevron-back"
        label="Go back"
        variant="surface"
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/(app)/(tabs)')))}
      />
      <View style={styles.pageHeaderCopy}>
        {eyebrow ? (
          <AppText variant="eyebrow" color={theme.colors.textMuted}>
            {eyebrow}
          </AppText>
        ) : null}
        {title ? (
          <AppText variant="title" numberOfLines={1}>
            {title}
          </AppText>
        ) : null}
      </View>
      <View style={styles.pageHeaderRight}>{right}</View>
    </View>
  );
}

export function SectionHeader({
  title,
  eyebrow,
  actionLabel,
  onAction,
  right,
}: {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
  right?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderCopy}>
        {eyebrow ? (
          <AppText variant="eyebrow" color={theme.colors.textMuted} style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="h3">{title}</AppText>
      </View>
      {right}
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          hitSlop={8}
          style={styles.sectionAction}
        >
          <AppText variant="labelStrong" color={theme.colors.primary}>
            {actionLabel}
          </AppText>
          <Ionicons name="arrow-forward" size={15} color={theme.colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function FlagRule({ height = 3, style }: { height?: number; style?: ViewStyle }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.flagRule, { height, borderRadius: height }, style]}
    >
      <View style={{ flex: 1, backgroundColor: brand.red }} />
      <View style={{ flex: 1, backgroundColor: brand.yellow }} />
      <View style={{ flex: 1, backgroundColor: brand.flagGreen }} />
      <View style={{ flex: 1, backgroundColor: brand.white }} />
      <View style={{ flex: 1, backgroundColor: brand.black }} />
    </View>
  );
}

export function SurfaceCard({
  children,
  style,
  padded = true,
}: {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: radius.lg,
          borderWidth: 1,
          padding: padded ? spacing.lg : 0,
          ...theme.shadows.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Divider({ style }: { style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <View
      style={[
        { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border },
        style,
      ]}
    />
  );
}

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'lime' | 'gold' | 'red' | 'green';
}) {
  const theme = useTheme();
  const palettes = {
    neutral: { bg: theme.colors.surfaceMuted, fg: theme.colors.textSecondary },
    lime: { bg: theme.colors.primarySoft, fg: theme.colors.primary },
    gold: { bg: theme.colors.goldSoft, fg: theme.colors.goldText },
    red: { bg: theme.colors.dangerSoft, fg: theme.colors.danger },
    green: { bg: theme.colors.successSoft, fg: theme.colors.success },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palettes.bg }]}>
      <AppText variant="monoSmall" color={palettes.fg}>
        {label}
      </AppText>
    </View>
  );
}

export function StatBlock({
  value,
  label,
  accent,
}: {
  value: string | number;
  label: string;
  accent?: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.stat}>
      <AppText variant="h2" color={accent ?? theme.colors.text}>
        {value}
      </AppText>
      <AppText variant="caption" color={theme.colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

export function GlowOrb({
  size = 240,
  color,
  style,
}: {
  size?: number;
  color?: string;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: color ?? theme.colors.border,
          opacity: 0.6,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pageHeader: {
    minHeight: layout.headerHeight + 8,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pageHeaderCopy: {
    flex: 1,
    gap: 2,
  },
  pageHeaderRight: {
    minWidth: 44,
    alignItems: 'flex-end',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionHeaderCopy: {
    flex: 1,
  },
  eyebrow: {
    marginBottom: 5,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingBottom: 2,
  },
  flagRule: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  stat: {
    gap: 1,
  },
});
