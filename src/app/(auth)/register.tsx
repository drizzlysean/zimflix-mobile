import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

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

export default function RegisterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { signUp, isConfigured } = useAuth();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const complete = useAuthCompletion(from);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (displayName.trim().length < 2) {
      setError(t('error.name'));
      return;
    }
    if (!isEmail(email)) {
      setError(t('error.invalidEmail'));
      return;
    }
    if (password.length < 8) {
      setError(t('error.passwordLength'));
      return;
    }
    if (password !== confirm) {
      setError(t('error.passwordMatch'));
      return;
    }
    if (!accepted) {
      setError('Please acknowledge the draft terms and privacy notice to continue.');
      return;
    }

    setLoading(true);
    const result = await signUp(email, password, displayName);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.needsConfirmation) {
      router.replace({
        pathname: '/(auth)/verify-email',
        params: { email: email.trim(), ...(from ? { from } : {}) },
      });
      return;
    }

    complete();
  };

  return (
    <AuthShell title={t('auth.register.title')} subtitle={t('auth.register.subtitle')}>
      {!isConfigured ? (
        <InlineNotice
          tone="warning"
          title="Registration is not configured"
          body="This build has no Supabase project. You can still finish onboarding as a guest and explore every screen."
        />
      ) : null}

      {error ? <InlineNotice tone="error" title="Could not create the account" body={error} /> : null}

      <View style={styles.form}>
        <TextField
          label={t('onboarding.complete.displayName')}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Your name"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          icon="person-outline"
        />
        <TextField
          label={t('common.email')}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          icon="mail-outline"
        />
        <TextField
          label={t('common.password')}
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
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Repeat your password"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          icon="shield-checkmark-outline"
        />
      </View>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        accessibilityLabel="Acknowledge the draft terms and privacy notice"
        onPress={() => setAccepted((value) => !value)}
        style={styles.termsRow}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: accepted ? theme.colors.primary : 'transparent',
              borderColor: accepted ? theme.colors.primary : theme.colors.borderStrong,
            },
          ]}
        >
          {accepted ? <Ionicons name="checkmark" size={13} color={theme.colors.onPrimary} /> : null}
        </View>
        <AppText variant="caption" color={theme.colors.textSecondary} style={styles.termsText}>
          {t('auth.register.terms')}
        </AppText>
      </Pressable>

      <Button
        label={t('auth.register.submit')}
        size="lg"
        fullWidth
        loading={loading}
        onPress={() => void submit()}
      />

      <View style={styles.inline}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {t('auth.register.haveAccount')}
        </AppText>
        <Link href={{ pathname: '/(auth)/login', params: from ? { from } : {} }} asChild>
          <Pressable accessibilityRole="link" hitSlop={8}>
            <AppText variant="labelStrong" color={theme.colors.primary}>
              {t('common.signIn')}
            </AppText>
          </Pressable>
        </Link>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  termsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  termsText: { flex: 1 },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
