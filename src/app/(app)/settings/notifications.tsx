import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ToggleRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { ensureNotificationChannel, getNotificationPermission, requestNotificationPermission } from '@/lib/notifications';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { NotificationPreferences } from '@/types/app';

export default function NotificationSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const notifications = useAppStore((s) => s.notifications);
  const updateNotifications = useAppStore((s) => s.updateNotifications);
  const [permission, setPermission] = useState<string>('checking');
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void getNotificationPermission()
      .then((status) => {
        if (mounted) setPermission(status);
      })
      .catch(() => {
        if (mounted) setPermission('undetermined');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const grant = async () => {
    try {
      await ensureNotificationChannel();
      const granted = await requestNotificationPermission();
      const status = await getNotificationPermission();
      setPermission(status);
      setNote(
        granted
          ? 'Notifications allowed. Choose below which updates you actually want.'
          : 'Permission was not granted. You can allow it in Android Settings → Apps → Zimflix → Notifications.',
      );
    } catch {
      setNote('Notification permission could not be requested on this device yet.');
    }
  };

  const rows: { key: keyof NotificationPreferences; title: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
    { key: 'newReleases', title: t('settings.notifications.newReleases'), icon: 'sparkles-outline' },
    { key: 'creators', title: t('settings.notifications.creators'), icon: 'person-outline' },
    { key: 'study', title: t('settings.notifications.study'), icon: 'school-outline' },
    { key: 'sports', title: t('settings.notifications.sports'), icon: 'football-outline' },
    { key: 'market', title: t('settings.notifications.market'), icon: 'bag-outline' },
    { key: 'downloads', title: t('settings.notifications.downloads'), icon: 'arrow-down-circle-outline' },
  ];

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.notifications')} eyebrow={t('settings.notificationsBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.permissionCard}>
          <AppText variant="title">{t('notifications.permission')}</AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Android permission: <AppText variant="labelStrong">{permission}</AppText>
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            {t('notifications.permissionBody')} Preferences below are saved on this device and applied
            when the notification service is connected.
          </AppText>
          <Button label={t('notifications.permission')} size="sm" onPress={() => void grant()} style={{ alignSelf: 'flex-start' }} />
        </SurfaceCard>

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <View>
          <SectionHeader eyebrow="Updates" title="What to send me" />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            {rows.map((row, index) => (
              <View key={row.key}>
                {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                <ToggleRow
                  icon={row.icon}
                  title={row.title}
                  value={notifications[row.key]}
                  onValueChange={(value) => updateNotifications({ [row.key]: value } as Partial<NotificationPreferences>)}
                />
              </View>
            ))}
          </SurfaceCard>
        </View>

        <InlineNotice
          tone="info"
          body="Zimflix does not send test or promotional notifications. The inbox stays empty until real updates exist."
        />
        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  permissionCard: { gap: spacing.sm },
  toggleCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
});
