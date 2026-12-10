import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/form';
import { AuthShell } from '@/features/auth/auth-shell';
import { useAuthCompletion } from '@/features/auth/use-auth-completion';
import { isEmail } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function LoginScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { signIn, isConfigured } = useAuth();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const complete = useAuthCompletion(from);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (!isEmail(email)) {
      setError(t('error.invalidEmail'));
      return;
    }
    if (password.length < 8) {
      setError(t('error.passwordLength'));
      return;
    }

    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    complete();
  };

  return (
    <AuthShell
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle')}
      footer={
        <View style={styles.footer}>
          <AppText variant="caption" color={theme.colors.textMuted} align="center">
            By signing in you accept that this is a pre-launch build. Published titles, purchases and
            live services may not be available.
          </AppText>
        </View>
      }
    >
      {!isConfigured ? (
        <InlineNotice
          tone="warning"
          title="Authentication is not configured"
          body="Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable sign-in. The rest of the app remains available in local preview mode."
        />
      ) : null}

      {error ? <InlineNotice tone="error" title="Could not sign in" body={error} /> : null}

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
          returnKeyType="next"
          icon="mail-outline"
        />
        <TextField
          label={t('common.password')}
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          secure
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          icon="lock-closed-outline"
        />
      </View>

      <Button
        label={t('auth.login.submit')}
        size="lg"
        fullWidth
        loading={loading}
        onPress={() => void submit()}
      />

      <View style={styles.links}>
        <Link href="/(auth)/forgot-password" asChild>
          <Pressable accessibilityRole="link" hitSlop={8}>
            <AppText variant="labelStrong" color={theme.colors.primary}>
              {t('auth.login.forgot')}
            </AppText>
          </Pressable>
        </Link>
        <View style={styles.inline}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            {t('auth.login.noAccount')}
          </AppText>
          <Link href={{ pathname: '/(auth)/register', params: from ? { from } : {} }} asChild>
            <Pressable accessibilityRole="link" hitSlop={8}>
              <AppText variant="labelStrong" color={theme.colors.primary}>
                {t('common.createAccount')}
              </AppText>
            </Pressable>
          </Link>
        </View>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  links: { gap: spacing.sm, alignItems: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footer: { marginTop: spacing.md },
});
