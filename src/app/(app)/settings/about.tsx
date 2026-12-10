import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Application from 'expo-application';

import { BrandMark, BrandWordmark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { FlagRule, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useBackendHealth } from '@/hooks/use-backend-health';
import { useTranslation } from '@/lib/i18n';
import { supabaseConfig } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

const LEGAL_DOCS = [
  { id: 'terms', label: 'Terms of Use', body: 'Draft — requires legal review before launch' },
  { id: 'privacy', label: 'Privacy Policy', body: 'Draft — requires legal review before launch' },
  { id: 'cookies', label: 'Cookie Policy', body: 'Draft — web notice, mirrored here for completeness' },
  { id: 'content-guidelines', label: 'Content Guidelines', body: 'Creator standards and review expectations' },
  { id: 'copyright', label: 'Copyright & Takedown', body: 'How rights holders reach Zimflix' },
] as const;

export default function AboutSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const health = useBackendHealth();

  const version = Application.nativeApplicationVersion ?? '0.1.0';
  const build = Application.nativeBuildVersion ?? '1';

  const statusTitle =
    health.data?.status === 'online'
      ? t('settings.backendOnline')
      : health.data?.status === 'schema'
        ? t('settings.backendSchema')
        : health.data?.status === 'unreachable'
          ? t('settings.backendUnreachable')
          : t('settings.backendUnconfigured');
  const statusBody =
    health.data?.status === 'online'
      ? t('settings.backendOnlineBody')
      : health.data?.status === 'schema'
        ? t('settings.backendSchemaBody')
        : health.data?.status === 'unreachable'
          ? t('settings.backendUnreachableBody')
          : t('settings.backendUnconfiguredBody');

  const openLegal = (doc: string) => router.push({ pathname: '/(app)/legal/[doc]', params: { doc } });

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.about')} eyebrow={t('settings.aboutBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.brandCard}>
          <View style={styles.brandRow}>
            <BrandMark size={52} />
            <View style={styles.brandCopy}>
              <BrandWordmark width={120} />
              <AppText variant="caption" color={theme.colors.textMuted}>
                Zimbabwe-first streaming, study and marketplace — in development.
              </AppText>
            </View>
          </View>
          <FlagRule height={3} />
          <View style={styles.metaRow}>
            <AppText variant="caption" color={theme.colors.textMuted}>
              Version {version} · Build {build}
            </AppText>
            <AppText variant="monoSmall" color={theme.colors.textMuted}>
              PRE-LAUNCH
            </AppText>
          </View>
        </SurfaceCard>

        <View>
          <SectionHeader eyebrow="Connection" title={t('settings.backend')} />
          <SurfaceCard style={styles.statusCard}>
            <View style={styles.statusHead}>
              <AppText variant="title">{statusTitle}</AppText>
              <AppText variant="monoSmall" color={theme.colors.textMuted}>
                {supabaseConfig.projectRef}
              </AppText>
            </View>
            <AppText variant="caption" color={theme.colors.textSecondary}>
              {statusBody}
            </AppText>
            {health.isFetching ? (
              <AppText variant="caption" color={theme.colors.textMuted}>
                Checking…
              </AppText>
            ) : null}
            <Button
              label={t('common.retry')}
              size="sm"
              variant="secondary"
              onPress={() => void health.refetch()}
              style={{ alignSelf: 'flex-start' }}
            />
          </SurfaceCard>
          {!supabaseConfig.isConfigured ? (
            <InlineNotice tone="warning" body="EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set in this build." />
          ) : null}
        </View>

        <View>
          <SectionHeader eyebrow="Policies" title="Legal & policies" />
          <SurfaceCard padded={false} style={styles.menuCard}>
            {LEGAL_DOCS.map((doc, index) => (
              <View key={doc.id}>
                {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                <ListRow icon="document-text-outline" title={doc.label} body={doc.body} onPress={() => openLegal(doc.id)} />
              </View>
            ))}
          </SurfaceCard>
        </View>

        <SurfaceCard style={styles.noticeCard}>
          <AppText variant="labelStrong">Open-source notices</AppText>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.bodyText}>
            Zimflix mobile is built with Expo, React Native, Expo Router, Supabase, TanStack Query and
            Zustand. Full licence texts ship with each dependency in the app bundle and are available
            from their publishers.
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            The gold Zimbabwe Bird playmark is the approved Zimflix v1.3 artwork and is reproduced
            exactly as supplied.
          </AppText>
        </SurfaceCard>

        <AppText variant="monoSmall" color={theme.colors.textMuted} align="center">
          MADE IN ZIMBABWE · FOR ZIMBABWE AND THE DIASPORA
        </AppText>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  brandCard: { gap: spacing.md },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  brandCopy: { flex: 1, gap: 4 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusCard: { gap: spacing.sm },
  statusHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  menuCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  noticeCard: { gap: spacing.sm },
  bodyText: { marginTop: 2 },
});
