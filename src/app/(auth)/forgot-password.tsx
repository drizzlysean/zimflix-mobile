import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/form';
import { AuthShell } from '@/features/auth/auth-shell';
import { isEmail } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { resetPassword, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (!isEmail(email)) {
      setError(t('error.invalidEmail'));
      return;
    }
    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setRequested(true);
  };

  return (
    <AuthShell title={t('auth.forgot.title')} subtitle={t('auth.forgot.subtitle')}>
      {!isConfigured ? (
        <InlineNotice
          tone="warning"
          title="Email delivery is not configured"
          body="Supabase is not configured in this build, so no reset email can be sent. Nothing was attempted."
        />
      ) : null}

      {error ? <InlineNotice tone="error" title="Request failed" body={error} /> : null}

      {requested ? (
        <View
          style={[styles.success, { backgroundColor: theme.colors.successSoft, borderColor: theme.colors.border }]}
        >
          <AppText variant="labelStrong" color={theme.colors.success}>
            {t('auth.forgot.sent')}
          </AppText>
          <AppText variant="caption" color={theme.colors.textSecondary}>
            Reset links are only delivered when the Supabase mail provider is configured. Check your
            spam folder before requesting another link.
          </AppText>
        </View>
      ) : (
        <View style={styles.form}>
          <TextField
            label={t('common.email')}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={() => void submit()}
            icon="mail-outline"
          />
          <Button
            label={t('auth.forgot.submit')}
            size="lg"
            fullWidth
            loading={loading}
            disabled={requested || !isConfigured}
            onPress={() => void submit()}
          />
        </View>
      )}

      <AppText variant="caption" color={theme.colors.textMuted} align="center">
        A reset request never confirms whether an address is registered.
      </AppText>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  success: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
