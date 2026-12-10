import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/form';
import { OnboardingScaffold } from '@/features/onboarding/onboarding-scaffold';
import { LANGUAGES, useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import { INTERESTS } from '@/data/catalogue';

export default function CompleteProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, language } = useTranslation();
  const { user } = useAuth();
  const storedName = useAppStore((state) => state.localProfile.displayName);
  const interests = useAppStore((state) => state.localProfile.interests);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const suggestedName =
    storedName ||
    (typeof user?.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : '') ||
    user?.email?.split('@')[0] ||
    '';

  const [name, setName] = useState(suggestedName);
  const [touched, setTouched] = useState(false);

  const trimmed = name.trim();
  const error = touched && trimmed.length < 2 ? t('error.name') : undefined;
  const chosenInterests = INTERESTS.filter((entry) => interests.includes(entry.id));

  const finish = () => {
    setTouched(true);
    if (trimmed.length < 2) return;
    completeOnboarding({ displayName: trimmed });
    router.replace('/(app)/(tabs)');
  };

  return (
    <OnboardingScaffold
      step={4}
      title={t('onboarding.complete.title')}
      body={t('onboarding.complete.body')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t('onboarding.complete.finish')}
          size="lg"
          fullWidth
          iconRight="arrow-forward"
          onPress={finish}
        />
      }
    >
      <TextField
        label={t('onboarding.complete.displayName')}
        value={name}
        onChangeText={setName}
        placeholder={t('onboarding.complete.displayNamePlaceholder')}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="done"
        onSubmitEditing={finish}
        error={error}
        icon="person-outline"
        hint="This stays on your device until account sync is configured."
      />

      <View
        style={[
          styles.summary,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
      >
        <AppText variant="eyebrow" color={theme.colors.textMuted}>
          Your starting point
        </AppText>
        <View style={styles.summaryRow}>
          <AppText variant="label" color={theme.colors.textSecondary}>
            Language
          </AppText>
          <AppText variant="labelStrong">
            {LANGUAGES.find((entry) => entry.code === language)?.nativeLabel}
          </AppText>
        </View>
        <View style={styles.summaryRow}>
          <AppText variant="label" color={theme.colors.textSecondary}>
            Interests
          </AppText>
          <AppText variant="labelStrong" style={styles.summaryValue} numberOfLines={2}>
            {chosenInterests.length
              ? chosenInterests.map((entry) => entry.label).join(' · ')
              : 'None selected'}
          </AppText>
        </View>
        <View style={styles.summaryRow}>
          <AppText variant="label" color={theme.colors.textSecondary}>
            Theme
          </AppText>
          <AppText variant="labelStrong">Follows system</AppText>
        </View>
        <AppText variant="caption" color={theme.colors.textMuted} style={styles.summaryNote}>
          You can change all of this in Settings. Nothing is published to a profile.
        </AppText>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  summary: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  summaryValue: { flex: 1, textAlign: 'right' },
  summaryNote: { marginTop: -2 },
});
