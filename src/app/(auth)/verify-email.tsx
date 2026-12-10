import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/feedback';
import { AuthShell } from '@/features/auth/auth-shell';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function VerifyEmailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { resendVerification, isConfigured } = useAuth();
  const { email = '', from } = useLocalSearchParams<{ email?: string; from?: string }>();

  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const resend = async () => {
    setError(null);
    setStatus(null);
    setLoading(true);
    const result = await resendVerification(email);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setStatus('A new confirmation request was accepted. Delivery depends on the Supabase mail provider.');
    setCooldown(30);
  };

  return (
    <AuthShell
      title={t('auth.verify.title')}
      subtitle={t('auth.verify.subtitle')}
      showFlag={false}
    >
      <View
        style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
      >
        <View style={[styles.icon, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="mail-unread-outline" size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.copy}>
          <AppText variant="eyebrow" color={theme.colors.textMuted}>
            Confirmation sent to
          </AppText>
          <AppText variant="title" numberOfLines={1}>
            {email || 'your email address'}
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Open the link on this device, then return to Zimflix and sign in. The link is handled by
            Supabase Auth.
          </AppText>
        </View>
      </View>

      {status ? <InlineNotice tone="success" body={status} /> : null}
      {error ? <InlineNotice tone="error" title="Could not resend" body={error} /> : null}

      <View style={styles.actions}>
        <Button
          label={
            cooldown > 0 ? `${t('auth.verify.resend')} (${cooldown}s)` : t('auth.verify.resend')
          }
          variant="secondary"
          fullWidth
          loading={loading}
          disabled={!isConfigured || cooldown > 0}
          onPress={() => void resend()}
        />
        <Button
          label={t('common.signIn')}
          variant="primary"
          fullWidth
          onPress={() =>
            router.replace({
              pathname: '/(auth)/login',
              params: from ? { from } : {},
            })
          }
        />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { gap: 3 },
  actions: { gap: spacing.sm },
});
