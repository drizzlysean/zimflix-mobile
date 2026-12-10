import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/controls';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, StatBlock, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function CreatorIndexScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { user, status } = useAuth();
  const authenticated = status === 'authenticated' && Boolean(user);

  if (!authenticated) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('creator.title')} eyebrow={t('creator.subtitle')} />
        <View style={styles.pad}>
          <EmptyState
            icon="lock-closed-outline"
            title={t('creator.gate.title')}
            body={t('creator.gate.body')}
            actionLabel={t('common.signIn')}
            onAction={() => router.push('/(auth)/login')}
            secondaryLabel={t('common.createAccount')}
            onSecondary={() => router.push('/(auth)/register')}
          />
          <InlineNotice
            tone="info"
            body="Creator publishing also waits for media storage, rights confirmation and review on the backend. Signing in prepares the tooling; it does not publish anything."
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('creator.title')} eyebrow={t('creator.subtitle')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <StatBlock value="—" label={t('creator.analytics.reach')} />
            <StatBlock value="—" label={t('creator.analytics.watchTime')} />
            <StatBlock value="—" label={t('creator.analytics.followers')} />
          </View>
          <AppText variant="caption" color={theme.colors.textMuted} align="center">
            {t('creator.analytics.noData')} Metrics appear only when real viewing data is measured.
          </AppText>
        </SurfaceCard>

        <View style={styles.actions}>
          <Button
            label={t('creator.upload')}
            icon="cloud-upload-outline"
            onPress={() => router.push('/(app)/creator/upload')}
            style={{ flex: 1 }}
          />
          <Button
            label={t('creator.analytics')}
            icon="analytics-outline"
            variant="secondary"
            onPress={() => router.push('/(app)/creator/analytics')}
          />
        </View>

        <View>
          <SectionHeader eyebrow="Manage" title={t('creator.content')} />
          <EmptyState
            icon="videocam-outline"
            title={t('creator.empty.title')}
            body={t('creator.empty.body')}
            actionLabel={t('creator.upload')}
            onAction={() => router.push('/(app)/creator/upload')}
          />
        </View>

        <SurfaceCard padded={false} style={styles.menuCard}>
          <ListRow icon="shield-checkmark-outline" title="Rights & review" body="Every upload needs a rights confirmation and passes review before publishing." onPress={() => router.push({ pathname: '/(app)/legal/[doc]', params: { doc: 'content-guidelines' } })} />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <ListRow icon="analytics-outline" title={t('creator.analytics')} body={t('creator.analytics.empty')} onPress={() => router.push('/(app)/creator/analytics')} />
        </SurfaceCard>

        <InlineNotice
          tone="warning"
          title={t('creator.upload.disabled')}
          body="Local drafts are saved on this device only. Upload endpoints activate with authenticated storage accounts on the backend."
        />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  pad: { padding: spacing.lg, gap: spacing.md },
  statsCard: { gap: spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  menuCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
});
