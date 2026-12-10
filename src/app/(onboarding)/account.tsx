import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { OnboardingScaffold } from '@/features/onboarding/onboarding-scaffold';
import { useAuth } from '@/providers/auth-provider';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function AccountScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation();
  const { status, user, isConfigured } = useAuth();

  const authenticated = status === 'authenticated' && user;

  return (
    <OnboardingScaffold
      step={3}
      title={t('onboarding.account.title')}
      body={t('onboarding.account.body')}
      onBack={() => router.back()}
      footer={
        <Button
          label={authenticated ? t('common.continue') : t('onboarding.account.guest')}
          size="lg"
          fullWidth
          iconRight="arrow-forward"
          onPress={() => router.push('/(onboarding)/complete')}
        />
      }
    >
      {authenticated ? (
        <InlineNotice
          tone="success"
          title="Signed in"
          body={`${user.email ?? 'Your account'} is connected. Your watchlist and learning progress can sync when the backend schema is installed.`}
        />
      ) : null}

      <View style={styles.list}>
        <ChoiceCard
          title={t('common.createAccount')}
          body="Email and password. Confirmation is handled by Supabase."
          icon="person-add-outline"
          accent={theme.colors.primary}
          onPress={() => router.push('/(auth)/register?from=onboarding')}
        />
        <ChoiceCard
          title={t('common.signIn')}
          body={t('onboarding.account.hasAccount')}
          icon="log-in-outline"
          accent={theme.colors.gold}
          onPress={() => router.push('/(auth)/login?from=onboarding')}
        />
        <ChoiceCard
          title={t('onboarding.account.guest')}
          body="Keep preferences and downloads on this device. You can sign in later."
          icon="person-outline"
          accent={theme.colors.textMuted}
          onPress={() => router.push('/(onboarding)/complete')}
        />
      </View>

      {!isConfigured ? (
        <InlineNotice
          tone="warning"
          title="Accounts are not connected in this build"
          body="The Supabase project is not configured, so registration and sign-in cannot complete yet. Guest mode stays fully usable."
        />
      ) : null}

      <View style={styles.privacy}>
        <Ionicons name="shield-checkmark-outline" size={17} color={theme.colors.textMuted} />
        <AppText variant="caption" color={theme.colors.textMuted} style={styles.privacyText}>
          Sessions are encrypted in the device secure store. Zimflix never stores passwords in plain
          storage.
        </AppText>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  privacy: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  privacyText: { flex: 1 },
});
