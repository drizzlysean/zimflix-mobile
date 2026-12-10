import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard, SegmentedControl, ToggleRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { PlaybackQuality, VideoRate } from '@/types/app';

const RATES: VideoRate[] = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function PlaybackSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const playback = useAppStore((s) => s.playback);
  const updatePlayback = useAppStore((s) => s.updatePlayback);
  const [note, setNote] = useState<string | null>(null);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.playback')} eyebrow={t('settings.playbackBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View>
          <SectionHeader eyebrow="Streaming" title={t('settings.playback.quality')} />
          <View style={styles.choiceList}>
            <ChoiceCard
              title={t('settings.playback.qualityAuto')}
              body="Adapts to your connection. Best for mobile data."
              icon="speedometer-outline"
              selected={playback.quality === 'auto'}
              onPress={() => updatePlayback({ quality: 'auto' satisfies PlaybackQuality })}
            />
            <ChoiceCard
              title={t('settings.playback.qualityDataSaver')}
              body="Lower resolutions first. Uses less data."
              icon="leaf-outline"
              selected={playback.quality === 'data-saver'}
              onPress={() => updatePlayback({ quality: 'data-saver' })}
            />
            <ChoiceCard
              title={t('settings.playback.qualityHigh')}
              body="Highest available quality. Best on Wi-Fi."
              icon="sparkles-outline"
              selected={playback.quality === 'high'}
              onPress={() => updatePlayback({ quality: 'high' })}
            />
          </View>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.hint}>
            HLS streams adapt automatically; this preference is honoured by the player where the
            stream exposes quality tracks.
          </AppText>
        </View>

        <View>
          <SectionHeader eyebrow="Downloads" title={t('settings.playback.downloadQuality')} />
          <SegmentedControl
            options={[
              { value: 'standard', label: t('settings.playback.standard') },
              { value: 'high', label: t('settings.playback.high') },
            ]}
            value={playback.downloadQuality}
            onChange={(value) => updatePlayback({ downloadQuality: value })}
          />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            <ToggleRow
              icon="wifi-outline"
              title={t('settings.playback.wifi')}
              body="Applies to new downloads. Existing files stay on device."
              value={playback.wifiOnlyDownloads}
              onValueChange={(value) => updatePlayback({ wifiOnlyDownloads: value })}
            />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Player" title={t('settings.playback.rate')} />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            <ToggleRow
              icon="play-skip-forward-outline"
              title={t('settings.playback.autoplay')}
              value={playback.autoplayNext}
              onValueChange={(value) => updatePlayback({ autoplayNext: value })}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <ToggleRow
              icon="text-outline"
              title={t('settings.playback.subtitles')}
              body="Uses the first subtitle track a stream provides."
              value={playback.subtitles}
              onValueChange={(value) => updatePlayback({ subtitles: value })}
            />
          </SurfaceCard>
          <AppText variant="label" color={theme.colors.textSecondary} style={styles.rateLabel}>
            {t('settings.playback.rate')}
          </AppText>
          <View style={styles.rateRow}>
            {RATES.map((rate) => (
              <View key={rate} style={styles.rateCell}>
                <Button
                  label={`${rate}×`}
                  size="sm"
                  variant={playback.defaultRate === rate ? 'primary' : 'secondary'}
                  onPress={() => {
                    updatePlayback({ defaultRate: rate });
                    setNote(`Default speed set to ${rate}×. It applies the next time you open the player.`);
                  }}
                />
              </View>
            ))}
          </View>
        </View>

        {note ? <InlineNotice tone="success" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  choiceList: { gap: spacing.sm },
  hint: { marginTop: spacing.sm },
  toggleCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg, marginTop: spacing.md },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  rateLabel: { marginTop: spacing.lg, marginBottom: spacing.sm },
  rateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  rateCell: { minWidth: 56 },
});
