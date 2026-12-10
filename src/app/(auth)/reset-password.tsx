import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/form';
import { AuthShell } from '@/features/auth/auth-shell';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function ResetPasswordScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { exchangeCode, updatePassword, refreshSession, isConfigured, status } = useAuth();
  const { code } = useLocalSearchParams<{ code?: string }>();

  const [exchanging, setExchanging] = useState(Boolean(code));
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const attempted = useRef(false);

  useEffect(() => {
    if (!code || attempted.current) return;
    attempted.current = true;
    void (async () => {
      const result = await exchangeCode(code);
      if (result.error) {
        setExchangeError(result.error);
      } else {
        await refreshSession();
      }
      setExchanging(false);
    })();
  }, [code, exchangeCode, refreshSession]);

  const submit = async () => {
    setError(null);
    if (password.length < 8) {
      setError(t('error.passwordLength'));
      return;
    }
    if (password !== confirm) {
      setError(t('error.passwordMatch'));
      return;
    }
    setLoading(true);
    const result = await updatePassword(password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDone(true);
  };

  return (
    <AuthShell title={t('auth.reset.title')} subtitle={t('auth.reset.subtitle')} showFlag={false}>
      {!isConfigured ? (
        <InlineNotice
          tone="warning"
          title="Authentication is not configured"
          body="Password resets need a configured Supabase project. This screen cannot complete in local preview mode."
        />
      ) : null}

      {exchangeError ? (
        <InlineNotice
          tone="error"
          title="This reset link could not be used"
          body={`${exchangeError} Request a new link from the sign-in screen.`}
        />
      ) : null}

      {done ? (
        <View style={styles.success}>
          <InlineNotice tone="success" title="Password updated" body="Sign in again with your new password." />
          <Button
            label={t('common.signIn')}
            fullWidth
            onPress={() => router.replace('/(auth)/login')}
          />
        </View>
      ) : (
        <View style={styles.form}>
          <TextField
            label="New password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            secure
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            icon="lock-closed-outline"
          />
          <TextField
            label="Confirm new password"
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Repeat your new password"
            secure
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
            icon="shield-checkmark-outline"
          />
          {error ? <InlineNotice tone="error" body={error} /> : null}
          <Button
            label={t('auth.reset.submit')}
            size="lg"
            fullWidth
            loading={loading}
            disabled={exchanging || !isConfigured || status === 'anonymous'}
            onPress={() => void submit()}
          />
          {status === 'anonymous' ? (
            <AppText variant="caption" color={theme.colors.textMuted} align="center">
              Open the reset link from your email first. A valid recovery session is required.
            </AppText>
          ) : null}
        </View>
      )}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  success: { gap: spacing.md },
});
