import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip, HorizontalChips } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll } from '@/components/ui/screen';
import { formatRelativeDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ensureNotificationChannel, getNotificationPermission, requestNotificationPermission } from '@/lib/notifications';
import { fetchNotifications } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'release', label: 'Releases' },
  { id: 'creator', label: 'Creators' },
  { id: 'study', label: 'Study' },
  { id: 'sport', label: 'Sport' },
  { id: 'download', label: 'Downloads' },
] as const;

export default function NotificationsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [category, setCategory] = useState<string>('all');
  const [permission, setPermission] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetchNotifications(30),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const notifications = (notificationsQuery.data ?? []).filter(
    (n) => category === 'all' || n.category === category,
  );

  const enableNotifications = async () => {
    try {
      await ensureNotificationChannel();
      const granted = await requestNotificationPermission();
      const status = await getNotificationPermission();
      setPermission(status);
      setNote(
        granted
          ? 'Notifications allowed. Zimflix will only send updates you choose in Settings.'
          : 'Notifications are off. You can allow them any time in Android Settings → Apps → Zimflix.',
      );
    } catch {
      setNote('Notification permission could not be checked on this device yet.');
    }
  };

  const iconFor = (value: string) => {
    switch (value) {
      case 'release':
        return 'sparkles-outline' as const;
      case 'creator':
        return 'person-outline' as const;
      case 'study':
        return 'school-outline' as const;
      case 'sport':
        return 'football-outline' as const;
      case 'download':
        return 'arrow-down-circle-outline' as const;
      default:
        return 'notifications-outline' as const;
    }
  };

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('notifications.title')} eyebrow="Releases · Creators · Study" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={[styles.permissionCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={[styles.permissionIcon, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="notifications-outline" size={20} color={theme.colors.primary} />
          </View>
          <View style={styles.permissionCopy}>
            <AppText variant="labelStrong">{t('notifications.permission')}</AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {t('notifications.permissionBody')}
              {permission ? ` Current status: ${permission}.` : ''}
            </AppText>
          </View>
          <Button label="Allow" size="sm" onPress={() => void enableNotifications()} />
        </View>

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <HorizontalChips>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </HorizontalChips>

        {notificationsQuery.isLoading ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={76} radiusValue={16} />
            ))}
          </View>
        ) : notificationsQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Notifications could not be loaded"
            body="Check your connection and try again."
            actionLabel={t('common.retry')}
            onAction={() => void notificationsQuery.refetch()}
          />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title={t('notifications.empty.title')}
            body={
              isSupabaseConfigured
                ? t('notifications.empty.body')
                : 'The notification service connects when the backend is active. This inbox will stay empty rather than showing invented alerts.'
            }
            actionLabel={category !== 'all' ? 'Show all' : undefined}
            onAction={() => setCategory('all')}
            secondaryLabel="Notification settings"
            onSecondary={() => router.push('/(app)/settings/notifications')}
          />
        ) : (
          <View style={[styles.listCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            {notifications.map((notification, index) => (
              <View key={notification.id}>
                {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                <View style={styles.row}>
                  <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceMuted }]}>
                    <Ionicons name={iconFor(notification.category)} size={19} color={theme.colors.primary} />
                  </View>
                  <View style={styles.rowCopy}>
                    <AppText variant="labelStrong" numberOfLines={2}>
                      {notification.title}
                    </AppText>
                    <AppText variant="caption" color={theme.colors.textSecondary} numberOfLines={2}>
                      {notification.body}
                    </AppText>
                    <AppText variant="monoSmall" color={theme.colors.textMuted}>
                      {formatRelativeDate(notification.createdAt).toUpperCase()}
                      {notification.readAt ? '' : ' · NEW'}
                    </AppText>
                  </View>
                  {notification.href ? (
                    <Button
                      label="Open"
                      size="sm"
                      variant="ghost"
                      onPress={() => router.push(notification.href as never)}
                    />
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  permissionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  permissionIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  permissionCopy: { flex: 1, gap: 2 },
  skeletons: { gap: spacing.sm },
  listCard: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.md },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 60 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.md },
  rowIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 3 },
});
