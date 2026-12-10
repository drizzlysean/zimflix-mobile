import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, StatBlock, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function CreatorAnalyticsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('creator.analytics')} eyebrow={t('creator.dashboard')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <StatBlock value="—" label={t('creator.analytics.reach')} />
            <StatBlock value="—" label={t('creator.analytics.watchTime')} />
            <StatBlock value="—" label={t('creator.analytics.followers')} />
          </View>
        </SurfaceCard>

        <EmptyState
          icon="analytics-outline"
          title={t('creator.analytics.noData')}
          body={t('creator.analytics.empty')}
          actionLabel={t('creator.upload')}
          onAction={() => router.push('/(app)/creator/upload')}
          secondaryLabel={t('creator.dashboard')}
          onSecondary={() => router.replace('/(app)/creator')}
        />

        <View>
          <SectionHeader eyebrow="How it will work" title="Honest metrics" />
          <SurfaceCard>
            <AppText variant="body" color={theme.colors.textSecondary}>
              When publishing goes live, Analytics will show measured reach, watch time and followers
              from real playback events — deduplicated and privacy-respecting. Until then every
              metric stays blank rather than showing invented audiences.
            </AppText>
          </SurfaceCard>
        </View>

        <InlineNotice
          tone="info"
          title="Monetisation is not live"
          body="Creator payouts, virtual gifts and revenue figures are explicitly out of scope for the pre-launch build and will not appear here as simulated numbers."
        />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  statsCard: { gap: spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
});
