/* eslint-disable react-hooks/immutability -- the expo-video player is a mutable native object by design (currentTime, playbackRate, muted). */
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { VideoView, useVideoPlayer, type VideoPlayer } from 'expo-video';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/screen';
import { formatDuration } from '@/lib/format';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { brand, radius, spacing } from '@/theme/tokens';

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export type VideoPlayerProps = {
  url: string;
  title: string;
  subtitle?: string;
  posterUrl?: string;
  startAt?: number;
  autoplay?: boolean;
  contentId?: string;
  titleId?: string;
  kind?: string;
  episodeLabel?: string;
  onEnded?: () => void;
  onError?: (message: string) => void;
};

/**
 * Custom-controls player on expo-video. Persists watch progress (throttled)
 * when identity params are supplied. Never invents a source.
 */
export function ZimVideoPlayer(props: VideoPlayerProps) {
  const theme = useTheme();
  const viewRef = useRef<VideoView>(null);
  const trackWidth = useRef(0);
  const lastSave = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rateIndex, setRateIndex] = useState(2);
  const [position, setPosition] = useState(props.startAt ?? 0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const setWatchProgress = useAppStore((s) => s.setWatchProgress);
  const defaultRate = useAppStore((s) => s.playback.defaultRate);
  const subtitlesOn = useAppStore((s) => s.playback.subtitles);

  const player: VideoPlayer = useVideoPlayer(props.url, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.5;
    p.playbackRate = defaultRate;
    if (props.startAt && props.startAt > 0) p.currentTime = props.startAt;
    p.subtitleTrack = subtitlesOn ? (p.availableSubtitleTracks[0] ?? null) : null;
    if (props.autoplay !== false) p.play();
  });

  useEffect(() => {
    const subs: { remove: () => void }[] = [];
    subs.push(
      player.addListener('playingChange', (e: { isPlaying: boolean }) => setPlaying(e.isPlaying)),
    );
    subs.push(
      player.addListener('statusChange', (e: { status: string; error?: { message?: string } }) => {
        if (e.status === 'error') {
          const msg = e.error?.message ?? 'The stream could not be loaded.';
          setError(msg);
          props.onError?.(msg);
        }
        if (e.status === 'readyToPlay') setError(null);
      }),
    );
    subs.push(
      player.addListener('timeUpdate', (e: { currentTime: number; bufferedPosition: number }) => {
        setPosition(e.currentTime);
        setDuration(player.duration || 0);
        const now = Date.now();
        if (props.contentId && props.titleId && now - lastSave.current > 8000) {
          lastSave.current = now;
          setWatchProgress({
            contentId: props.contentId,
            titleId: props.titleId,
            title: props.title,
            kind: props.kind ?? 'video',
            posterUrl: props.posterUrl,
            episodeLabel: props.episodeLabel,
            positionSeconds: e.currentTime,
            durationSeconds: player.duration || 0,
            updatedAt: new Date().toISOString(),
          });
        }
      }),
    );
    subs.push(
      player.addListener('playToEnd', () => {
        setEnded(true);
        setPlaying(false);
        props.onEnded?.();
      }),
    );
    subs.push(
      player.addListener('mutedChange', (e: { muted: boolean }) => setMuted(e.muted)),
    );
    return () => subs.forEach((s) => s.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  const togglePlay = () => {
    if (playing) player.pause();
    else {
      if (ended) {
        player.currentTime = 0;
        setEnded(false);
      }
      player.play();
    }
  };

  const seekBy = (delta: number) => {
    const next = Math.max(0, Math.min(duration || player.duration || 0, player.currentTime + delta));
    player.currentTime = next;
    setPosition(next);
  };

  const onTrackLayout = (e: LayoutChangeEvent) => {
    trackWidth.current = e.nativeEvent.layout.width;
  };

  const onTrackPress = (e: { nativeEvent: { locationX: number } }) => {
    const w = trackWidth.current;
    const d = duration || player.duration;
    if (!w || !d) return;
    const t = Math.max(0, Math.min(d, (e.nativeEvent.locationX / w) * d));
    player.currentTime = t;
    setPosition(t);
    setEnded(false);
  };

  const cycleRate = () => {
    const next = (rateIndex + 1) % RATES.length;
    setRateIndex(next);
    player.playbackRate = RATES[next];
  };

  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  return (
    <View style={styles.wrap}>
      <VideoView
        ref={viewRef}
        player={player}
        style={styles.video}
        contentFit="contain"
        nativeControls={false}
        surfaceType="textureView"
      />
      {error ? (
        <View style={styles.errorOverlay} pointerEvents="none">
          <Badge label="PLAYBACK FAILED" tone="red" />
          <AppText variant="caption" color="#FFFFFF" align="center" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
      <View style={styles.controls}>
        <View style={styles.metaRow}>
          <View style={styles.metaCopy}>
            <AppText variant="title" color="#FFFFFF" numberOfLines={1}>
              {props.title}
            </AppText>
            {props.subtitle ? (
              <AppText variant="caption" color="rgba(255,255,255,0.72)" numberOfLines={1}>
                {props.subtitle}
              </AppText>
            ) : null}
          </View>
          {ended ? <Badge label="FINISHED" tone="lime" /> : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Pause' : 'Play'}
          onPress={togglePlay}
          style={styles.track}
          onLayout={onTrackLayout}
          onStartShouldSetResponder={() => true}
          onResponderRelease={onTrackPress}
        >
          <View
            style={[
              styles.trackFill,
              { width: `${progress}%`, backgroundColor: brand.lime },
            ]}
          />
          <View
            style={[
              styles.thumb,
              {
                left: `${progress}%`,
                backgroundColor: brand.lime,
              },
            ]}
          />
        </Pressable>
        <View style={styles.timeRow}>
          <AppText variant="monoSmall" color="rgba(255,255,255,0.8)">
            {formatDuration(position)} / {formatDuration(duration)}
          </AppText>
          <AppText variant="monoSmall" color="rgba(255,255,255,0.6)">
            {RATES[rateIndex]}×
          </AppText>
        </View>

        <View style={styles.buttonRow}>
          <ControlButton label="Back 10 seconds" icon="play-back-outline" onPress={() => seekBy(-10)} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause' : 'Play'}
            onPress={togglePlay}
            style={styles.playButton}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={26} color={theme.colors.onPrimary} />
          </Pressable>
          <ControlButton label="Forward 10 seconds" icon="play-forward-outline" onPress={() => seekBy(10)} />
          <ControlButton
            label={muted ? 'Unmute' : 'Mute'}
            icon={muted ? 'volume-mute-outline' : 'volume-high-outline'}
            onPress={() => {
              player.muted = !player.muted;
            }}
          />
          <ControlButton label="Playback speed" icon="speedometer-outline" onPress={cycleRate} />
          <ControlButton
            label="Fullscreen"
            icon="expand-outline"
            onPress={() => void viewRef.current?.enterFullscreen().catch(() => undefined)}
          />
        </View>
      </View>
    </View>
  );
}

function ControlButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.controlButton, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={20} color="#FFFFFF" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#000000',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000000' },
  errorOverlay: {
    ...StyleSheet.absoluteFill,
    top: undefined,
    bottom: 92,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
  },
  errorText: { maxWidth: 320 },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.45)',
    gap: 6,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaCopy: { flex: 1, gap: 1 },
  track: {
    height: 22,
    justifyContent: 'center',
  },
  trackFill: {
    height: 4,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  controlButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.lime,
  },
});
