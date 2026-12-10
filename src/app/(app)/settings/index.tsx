import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Avatar, ChoiceCard, ListRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { FlagRule, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { LANGUAGES, useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { ThemeMode } from '@/types/app';

export default function SettingsIndexScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t, language } = useTranslation();
  const { user, isConfigured } = useAuth();
  const localProfile = useAppStore((s) => s.localProfile);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);

  const displayName =
    localProfile.displayName ||
    (typeof user?.user_metadata?.display_name === 'string' ? user.user_metadata.display_name : '') ||
    user?.email?.split('@')[0] ||
    'Guest';
  const languageLabel = LANGUAGES.find((l) => l.code === language)?.nativeLabel ?? 'English';

  const go = (href: string) => router.push(href as never);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.title')} eyebrow="Zimflix preferences" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.accountCard}>
          <View style={styles.accountRow}>
            <Avatar name={displayName} uri={localProfile.avatarUri} size={54} ring />
            <View style={styles.accountCopy}>
              <AppText variant="title" numberOfLines={1}>
                {displayName}
              </AppText>
              <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                {user?.email ?? t('settings.account.guest')}
              </AppText>
            </View>
          </View>
          <AppText variant="caption" color={theme.colors.textMuted}>
            {isConfigured ? t('settings.accountBody') : 'Guest mode on this device. Sign-in connects when the backend is active.'}
          </AppText>
        </SurfaceCard>

        {!isConfigured ? (
          <InlineNotice
            tone="warning"
            title={t('settings.backendUnconfigured')}
            body={t('settings.backendUnconfiguredBody')}
          />
        ) : null}

        <View>
          <SectionHeader eyebrow="Looks" title={t('settings.appearance')} />
          <View style={styles.choiceList}>
            {(
              [
                { value: 'system', label: t('settings.theme.system'), body: t('settings.theme.systemBody'), icon: 'phone-portrait-outline' },
                { value: 'light', label: t('settings.theme.light'), body: t('settings.theme.lightBody'), icon: 'sunny-outline' },
                { value: 'dark', label: t('settings.theme.dark'), body: t('settings.theme.darkBody'), icon: 'moon-outline' },
              ] as { value: ThemeMode; label: string; body: string; icon: ComponentProps<typeof Ionicons>['name'] }[]
            ).map((option) => (
              <ChoiceCard
                key={option.value}
                title={option.label}
                body={option.body}
                icon={option.icon}
                selected={themeMode === option.value}
                onPress={() => setThemeMode(option.value)}
              />
            ))}
          </View>
        </View>

        <View>
          <SectionHeader eyebrow="Preferences" title={t('settings.preferences')} />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <ListRow icon="language-outline" title={t('settings.language')} body={`${languageLabel} · ${t('settings.languageBody')}`} onPress={() => go('/(app)/settings/language')} />
            <Divider />
            <ListRow icon="play-circle-outline" title={t('settings.playback')} body={t('settings.playbackBody')} onPress={() => go('/(app)/settings/playback')} />
            <Divider />
            <ListRow icon="notifications-outline" title={t('settings.notifications')} body={t('settings.notificationsBody')} onPress={() => go('/(app)/settings/notifications')} />
            <Divider />
            <ListRow icon="accessibility-outline" title={t('settings.accessibility')} body={t('settings.accessibilityBody')} onPress={() => go('/(app)/settings/accessibility')} />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Account & safety" title={t('settings.privacy')} />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <ListRow icon="person-outline" title={t('settings.account')} body={t('settings.accountBody')} onPress={() => go('/(app)/settings/account')} />
            <Divider />
            <ListRow icon="shield-checkmark-outline" title={t('settings.privacy')} body="Visibility, blocking and recommendations" onPress={() => go('/(app)/settings/privacy')} />
            <Divider />
            <ListRow icon="server-outline" title={t('settings.data')} body={t('settings.dataBody')} onPress={() => go('/(app)/settings/data')} />
            <Divider />
            <ListRow icon="information-circle-outline" title={t('settings.about')} body={t('settings.aboutBody')} onPress={() => go('/(app)/settings/about')} />
          </SurfaceCard>
        </View>

        <FlagRule height={3} />
        <AppText variant="monoSmall" color={theme.colors.textMuted} align="center">
          ZIMFLIX · PRE-LAUNCH BUILD · v0.1.0
        </AppText>
      </ScreenScroll>
    </Screen>
  );
}

function Divider() {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border, marginLeft: spacing.lg }} />;
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  accountCard: { gap: spacing.md },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  accountCopy: { flex: 1, gap: 2 },
  choiceList: { gap: spacing.sm },
  menuCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
});
