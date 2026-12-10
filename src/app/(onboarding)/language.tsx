import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard } from '@/components/ui/controls';
import { OnboardingScaffold } from '@/features/onboarding/onboarding-scaffold';
import { LANGUAGES, useTranslation } from '@/lib/i18n';
import type { Language } from '@/types/app';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function LanguageScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, language } = useTranslation();
  const setLanguage = useAppStore((state) => state.setLanguage);

  const choose = (code: Language) => setLanguage(code);

  return (
    <OnboardingScaffold
      step={1}
      title={t('onboarding.language.title')}
      body={t('onboarding.language.body')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t('common.continue')}
          size="lg"
          fullWidth
          iconRight="arrow-forward"
          onPress={() => router.push('/(onboarding)/interests')}
        />
      }
    >
      <View style={styles.list}>
        {LANGUAGES.map((entry) => {
          const selected = entry.code === language;
          return (
            <ChoiceCard
              key={entry.code}
              title={entry.nativeLabel}
              body={`${entry.label} · ${entry.greeting}`}
              selected={selected}
              onPress={() => choose(entry.code)}
              icon="language-outline"
              accent={theme.colors.gold}
            />
          );
        })}
      </View>

      <View
        style={[styles.preview, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
      >
        <View style={[styles.previewIcon, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={theme.colors.primary} />
        </View>
        <View style={styles.previewCopy}>
          <AppText variant="eyebrow" color={theme.colors.textMuted}>
            Greeting preview
          </AppText>
          <AppText variant="h3">
            {LANGUAGES.find((entry) => entry.code === language)?.greeting ?? 'How are you?'}
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            English remains the complete interface language. Shona and isiNdebele cover greetings
            and selected labels today, with fuller translation planned.
          </AppText>
        </View>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  preview: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  previewIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCopy: { flex: 1, gap: 3 },
});
