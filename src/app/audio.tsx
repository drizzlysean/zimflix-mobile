import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ZimAudioPlayer } from '@/components/media/audio-player';
import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/feedback';
import { Screen } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

function param(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default function AudioScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const raw = useLocalSearchParams<{ url?: string; title?: string; subtitle?: string; poster?: string }>();

  const url = param(raw.url) || undefined;
  const title = param(raw.title) || 'Untitled audio';
  const subtitle = param(raw.subtitle) || undefined;
  const poster = param(raw.poster) || undefined;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <IconButton icon="chevron-down" label="Minimise audio player" onPress={() => router.back()} />
          <AppText variant="title" style={styles.topTitle} numberOfLines={1}>
            {t('music.nowPlaying')}
          </AppText>
          <View style={{ width: 44 }} />
        </View>

        <ZimAudioPlayer url={url} title={title} subtitle={subtitle} artworkUrl={poster} />

        {!url ? (
          <InlineNotice
            tone="warning"
            title="Nothing to play yet"
            body="Licensed audio will appear in Music and Voices once distribution rights are confirmed."
          />
        ) : (
          <InlineNotice
            tone="info"
            body="Playback continues in the background. Closing this sheet pauses nothing — reopen it any time from Music or Voices."
          />
        )}

        <Button
          label="Back to app"
          variant="secondary"
          onPress={() => router.back()}
          style={{ alignSelf: 'center' }}
        />
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          Zimflix audio · Background playback requires an authorised stream.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, gap: spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  topTitle: { flex: 1, textAlign: 'center' },
});
