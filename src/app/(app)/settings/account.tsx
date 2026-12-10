import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/form';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function AccountSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { user, status, isConfigured, signOut, resetPassword } = useAuth();
  const localProfile = useAppStore((s) => s.localProfile);
  const setLocalProfile = useAppStore((s) => s.setLocalProfile);

  const [displayName, setDisplayName] = useState(
    () =>
      localProfile.displayName ??
      (user && typeof user.user_metadata?.display_name === 'string'
        ? user.user_metadata.display_name
        : ''),
  );
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isGuest = status !== 'authenticated' || !user;

  const saveName = async () => {
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setNote(t('error.name'));
      return;
    }
    setBusy(true);
    setLocalProfile({ displayName: trimmed });
    setBusy(false);
    setNote(
      isConfigured && user
        ? 'Display name saved on this device. Profile sync activates with the backend schema.'
        : 'Display name saved on this device.',
    );
  };

  const sendReset = async () => {
    if (!user?.email) {
      setNote('Sign in first so we know where to send the reset link.');
      return;
    }
    setBusy(true);
    const result = await resetPassword(user.email);
    setBusy(false);
    setNote(
      result.error ??
        'If this address is registered, a reset link has been requested. Delivery depends on the configured mail provider.',
    );
  };

  const confirmSignOut = () => {
    Alert.alert(
      t('settings.signOutConfirm'),
      t('settings.signOutBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.signOut'),
          style: 'destructive',
          onPress: () => {
            void signOut().then(() => router.replace('/(app)/(tabs)'));
          },
        },
      ],
    );
  };

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.account')} eyebrow={t('settings.accountBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        {isGuest ? (
          <SurfaceCard style={styles.guestCard}>
            <AppText variant="title">{t('settings.account.guest')}</AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {t('settings.account.guestBody')}
            </AppText>
            <View style={styles.guestActions}>
              <Button label={t('common.signIn')} size="sm" onPress={() => router.push('/(auth)/login')} />
              <Button label={t('common.createAccount')} size="sm" variant="secondary" onPress={() => router.push('/(auth)/register')} />
            </View>
            {!isConfigured ? (
              <AppText variant="caption" color={theme.colors.warning}>
                Authentication is not connected in this build (no Supabase project configured).
              </AppText>
            ) : null}
          </SurfaceCard>
        ) : (
          <View style={styles.form}>
            <TextField
              label={t('settings.account.email')}
              value={user?.email ?? ''}
              onChangeText={() => undefined}
              editable={false}
              icon="mail-outline"
              hint="Email changes are handled by Supabase Auth confirmation."
            />
            <TextField
              label={t('settings.account.displayName')}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your display name"
              autoCapitalize="words"
              icon="person-outline"
            />
            <Button label={t('common.save')} loading={busy} onPress={() => void saveName()} style={{ alignSelf: 'flex-start' }} />
          </View>
        )}

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <View>
          <SectionHeader eyebrow="Security" title={t('settings.account.security')} />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <ListRow
              icon="lock-closed-outline"
              title={t('settings.account.password')}
              body={t('settings.account.passwordBody')}
              onPress={() => void sendReset()}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <ListRow
              icon="shield-checkmark-outline"
              title={t('settings.account.security')}
              body={t('settings.account.securityBody')}
              onPress={() => setNote('Sessions are stored encrypted in the device secure store and refresh automatically.')}
            />
          </SurfaceCard>
        </View>

        <SurfaceCard>
          <AppText variant="labelStrong" color={theme.colors.danger}>
            {t('settings.account.delete')}
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.bodyText}>
            {t('settings.account.deleteBody')} For now, sign out and clear app data to remove local
            copies. A server-side deletion flow ships with account sync.
          </AppText>
        </SurfaceCard>

        {!isGuest ? (
          <Button label={t('settings.signOut')} variant="danger" icon="log-out-outline" onPress={confirmSignOut} />
        ) : null}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  guestCard: { gap: spacing.sm },
  guestActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs, flexWrap: 'wrap' },
  form: { gap: spacing.md },
  menuCard: { paddingHorizontal: spacing.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  bodyText: { marginTop: 4 },
});
