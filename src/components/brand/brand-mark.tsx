import { useEffect } from 'react';
import { StyleSheet, View, type ImageStyle } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useMotionPreference } from '@/hooks/use-haptics';
import { useTheme } from '@/theme/theme-provider';
import { AppText } from '@/components/ui/app-text';

const playmarkSource = require('../../../assets/brand/playmark.png');
const wordmarkDarkSource = require('../../../assets/brand/wordmark-dark.png');
const wordmarkLightSource = require('../../../assets/brand/wordmark-light.png');

const PLAY_RATIO = 556 / 620;
const WORDMARK_RATIO = 2380 / 720;

export function BrandMark({
  size = 40,
  style,
  accessible = false,
}: {
  size?: number;
  style?: ImageStyle;
  accessible?: boolean;
}) {
  return (
    <Image
      source={playmarkSource}
      style={[{ width: size, height: size / PLAY_RATIO }, style]}
      contentFit="contain"
      accessibilityLabel={accessible ? 'Zimflix gold Zimbabwe Bird playmark' : undefined}
      accessible={accessible}
    />
  );
}

export function BrandWordmark({
  width = 132,
  tone,
  style,
}: {
  width?: number;
  tone?: 'light' | 'dark';
  style?: ImageStyle;
}) {
  const theme = useTheme();
  const resolvedTone = tone ?? theme.scheme;
  const source = resolvedTone === 'dark' ? wordmarkDarkSource : wordmarkLightSource;

  return (
    <Image
      source={source}
      style={[{ width, height: width / WORDMARK_RATIO }, style]}
      contentFit="contain"
      accessibilityLabel="Zimflix"
      accessible
    />
  );
}

export function BrandLoader({
  size = 48,
  label,
  compact = false,
}: {
  size?: number;
  label?: string;
  compact?: boolean;
}) {
  const theme = useTheme();
  const reduceMotion = useMotionPreference();
  const rotation = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      rotation.value = 0;
      pulse.value = 0.5;
      return;
    }

    rotation.value = withRepeat(
      withTiming(360, { duration: 2200, easing: Easing.inOut(Easing.cubic) }),
      -1,
      false,
    );
    pulse.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [pulse, reduceMotion, rotation]);

  const rotatingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + pulse.value * 0.35,
    transform: [{ scale: 0.92 + pulse.value * 0.12 }],
  }));

  return (
    <View
      style={[styles.loaderWrap, { height: size / PLAY_RATIO + (compact ? 0 : 28) }]}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading Zimflix"
    >
      <Animated.View
        style={[
          styles.loaderGlow,
          {
            width: size * 1.12,
            height: size * 1.12,
            borderRadius: size,
            borderColor: theme.colors.primary,
          },
          pulseStyle,
        ]}
      />
      <Animated.View style={rotatingStyle}>
        <BrandMark size={size} />
      </Animated.View>
      {label && !compact ? (
        <AppText variant="eyebrow" color={theme.colors.textMuted} style={styles.loaderLabel}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  loaderWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderGlow: {
    position: 'absolute',
    borderWidth: 1,
  },
  loaderLabel: {
    marginTop: 16,
  },
});
