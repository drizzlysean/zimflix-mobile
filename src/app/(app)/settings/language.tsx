import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll } from '@/components/ui/screen';
import { LANGUAGES, getGreeting, useTranslation } from '@/lib/i18n';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';
import type { Language } from '@/types/app';

export default function LanguageSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t, language, setLanguage } = useTranslation();

  const choose = (code: Language) => setLanguage(code);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.language')} eyebrow={t('settings.languageBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          {t('settings.language.body')}
        </AppText>

        <View style={styles.list}>
          {LANGUAGES.map((entry) => (
            <ChoiceCard
              key={entry.code}
              title={entry.nativeLabel}
              body={`${entry.label} · ${entry.greeting}`}
              icon="language-outline"
              accent={theme.colors.gold}
              selected={language === entry.code}
              onPress={() => choose(entry.code)}
            />
          ))}
        </View>

        <InlineNotice
          tone="info"
          title="Greeting preview"
          body={`${getGreeting(language)} — greetings and selected labels follow this choice everywhere. English remains the complete interface language while full Shona and isiNdebele translation is prepared with native speakers.`}
        />

        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  list: { gap: spacing.sm },
});
