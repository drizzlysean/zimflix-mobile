import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { formatDuration } from '@/lib/format';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export type AudioPlayerProps = {
  url?: string | null;
  title: string;
  subtitle?: string;
  artworkUrl?: string;
  autoplay?: boolean;
};

/** Background-capable audio player (expo-audio). Renders honestly when no source exists. */
export function ZimAudioPlayer({ url, title, subtitle, artworkUrl, autoplay = true }: AudioPlayerProps) {
  const theme = useTheme();
  const trackWidth = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const player = useAudioPlayer(url ?? null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: 'doNotMix',
          allowsRecording: false,
          shouldPlayInBackground: true,
        });
        if (!cancelled && autoplay && url) player.play();
      } catch {
        if (!cancelled) setError('Audio could not be initialised on this device.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // Player may already be released.
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!url) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <BrandMark size={36} />
        <AppText variant="title" align="center">
          No audio source
        </AppText>
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          This item has no authorised audio attached. Zimflix does not fake playback with unrelated
          media.
        </AppText>
      </View>
    );
  }

  const duration = status.duration || 0;
  const position = status.currentTime || 0;
  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  const onLayout = (e: LayoutChangeEvent) => {
    trackWidth.current = e.nativeEvent.layout.width;
  };
  const seek = (x: number) => {
    const w = trackWidth.current;
    if (!w || !duration) return;
    player.seekTo(Math.max(0, Math.min(duration, (x / w) * duration)));
  };

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={theme.scheme === 'dark' ? ['#0B3D22', '#04160D'] : ['#0B4A28', '#063B20']}
        style={styles.hero}
      >
        <View style={styles.artWrap}>
          {artworkUrl ? (
            <Image source={{ uri: artworkUrl }} style={styles.art} contentFit="cover" />
          ) : (
            <View style={styles.artFallback}>
              <BrandMark size={64} />
            </View>
          )}
        </View>
        <AppText variant="h3" color="#FFFFFF" align="center" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="rgba(255,255,255,0.72)" align="center" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
        {status.isBuffering ? (
          <AppText variant="monoSmall" color="#75F044">
            BUFFERING…
          </AppText>
        ) : null}
        {error ? (
          <AppText variant="caption" color="#FFD21F" align="center">
            {error}
          </AppText>
        ) : null}
      </LinearGradient>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel="Seek"
          accessibilityValue={{ now: Math.round(progress), min: 0, max: 100, text: `${formatDuration(position)} of ${formatDuration(duration)}` }}
          style={styles.track}
          onLayout={onLayout}
          onStartShouldSetResponder={() => true}
          onResponderRelease={(e) => seek(e.nativeEvent.locationX)}
        >
          <View style={[styles.fill, { width: `${progress}%` }]} />
          <View style={[styles.thumb, { left: `${progress}%` }]} />
        </Pressable>
        <View style={styles.timeRow}>
          <AppText variant="monoSmall" color={theme.colors.textMuted}>
            {formatDuration(position)}
          </AppText>
          <AppText variant="monoSmall" color={theme.colors.textMuted}>
            {formatDuration(duration)}
          </AppText>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back 15 seconds"
            onPress={() => player.seekTo(Math.max(0, position - 15))}
            style={styles.smallButton}
          >
            <Ionicons name="play-back-outline" size={22} color={theme.colors.text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'Pause' : 'Play'}
            onPress={() => (status.playing ? player.pause() : player.play())}
            style={[styles.playButton, { backgroundColor: theme.colors.primary }]}
          >
            <Ionicons name={status.playing ? 'pause' : 'play'} size={28} color={theme.colors.onPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Forward 30 seconds"
            onPress={() => player.seekTo(Math.min(duration || position + 30, position + 30))}
            style={styles.smallButton}
          >
            <Ionicons name="play-forward-outline" size={22} color={theme.colors.text} />
          </Pressable>
        </View>
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          Audio continues in the background with lock-screen controls.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  wrap: { gap: spacing.md },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  artWrap: { width: 168, height: 168, borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.xs },
  art: { width: '100%', height: '100%' },
  artFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  controls: { gap: spacing.xs, paddingHorizontal: spacing.xs },
  track: { height: 24, justifyContent: 'center' },
  fill: { height: 5, borderRadius: 3, backgroundColor: '#07843E' },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    backgroundColor: '#75F044',
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginVertical: spacing.sm,
  },
  smallButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  playButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
