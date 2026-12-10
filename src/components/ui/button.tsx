/* eslint-disable react-hooks/immutability -- Reanimated shared values are mutable by design. */
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BrandLoader } from '@/components/brand/brand-mark';
import { useHaptics, useMotionPreference } from '@/hooks/use-haptics';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing, type } from '@/theme/tokens';
import { AppText } from './app-text';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
  testID?: string;
};

const heights: Record<ButtonSize, number> = { sm: 38, md: 48, lg: 54 };

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const haptics = useHaptics();
  const reduceMotion = useMotionPreference();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const isDisabled = disabled || loading;
  const palette = {
    primary: {
      background: theme.colors.primary,
      border: theme.colors.primary,
      text: theme.colors.onPrimary,
    },
    secondary: {
      background: theme.colors.surface,
      border: theme.colors.borderStrong,
      text: theme.colors.text,
    },
    ghost: {
      background: 'transparent',
      border: 'transparent',
      text: theme.colors.text,
    },
    danger: {
      background: theme.colors.dangerSoft,
      border: 'transparent',
      text: theme.colors.danger,
    },
    gold: {
      background: theme.colors.gold,
      border: theme.colors.gold,
      text: '#241A02',
    },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      onPress={() => {
        if (isDisabled) return;
        haptics.light();
        onPress?.();
      }}
      onPressIn={() => {
        if (isDisabled) return;
        scale.value = reduceMotion ? 0.99 : withTiming(0.965, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = reduceMotion ? 1 : withSpring(1, { damping: 18, stiffness: 280 });
      }}
      disabled={isDisabled}
      style={[fullWidth && styles.fullWidth, style]}
    >
      <Animated.View
        style={[
          styles.content,
          {
            height: heights[size],
            paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
            backgroundColor: palette.background,
            borderColor: palette.border,
            opacity: isDisabled ? 0.48 : 1,
          },
          animatedStyle,
        ]}
      >
        {loading ? (
          <BrandLoader size={18} />
        ) : icon ? (
          <Ionicons name={icon} size={18} color={palette.text} />
        ) : null}
        <AppText
          variant="button"
          style={[styles.label, { color: palette.text, fontSize: type.button.fontSize }]}
        >
          {label}
        </AppText>
        {iconRight ? <Ionicons name={iconRight} size={17} color={palette.text} /> : null}
      </Animated.View>
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  variant = 'surface',
  size = 44,
  disabled = false,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  variant?: 'surface' | 'ghost' | 'dark';
  size?: number;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  const background =
    variant === 'surface'
      ? theme.colors.surface
      : variant === 'dark'
        ? 'rgba(0,0,0,0.44)'
        : 'transparent';
  const border = variant === 'ghost' ? 'transparent' : theme.colors.border;
  const color = variant === 'dark' ? '#FFFFFF' : theme.colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      onPress={() => {
        if (disabled) return;
        haptics.selection();
        onPress?.();
      }}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
          borderColor: border,
          opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={Math.round(size * 0.44)} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: { alignSelf: 'stretch' },
  content: {
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  label: {
    textAlign: 'center',
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
