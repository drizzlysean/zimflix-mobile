import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { OnboardingScaffold } from '@/features/onboarding/onboarding-scaffold';
import { INTERESTS } from '@/data/catalogue';
import { useHaptics } from '@/hooks/use-haptics';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function InterestsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const haptics = useHaptics();
  const { t } = useTranslation();
  const selected = useAppStore((state) => state.localProfile.interests);
  const toggleInterest = useAppStore((state) => state.toggleInterest);

  return (
    <OnboardingScaffold
      step={2}
      title={t('onboarding.interests.title')}
      body={t('onboarding.interests.body')}
      onBack={() => router.back()}
      showSkip
      skipLabel="Skip"
      onSkip={() => router.push('/(onboarding)/account')}
      footer={
        <Button
          label={selected.length ? `${t('common.continue')} · ${selected.length}` : t('common.continue')}
          size="lg"
          fullWidth
          iconRight="arrow-forward"
          onPress={() => router.push('/(onboarding)/account')}
        />
      }
    >
      <View style={styles.grid}>
        {INTERESTS.map((interest) => {
          const active = selected.includes(interest.id);
          return (
            <View key={interest.id} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={interest.label}
                accessibilityHint={interest.description}
                onPress={() => {
                  haptics.selection();
                  toggleInterest(interest.id);
                }}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.icon, { backgroundColor: `${interest.accent}1F` }]}>
                    <Ionicons
                      name={interest.icon as keyof typeof Ionicons.glyphMap}
                      size={19}
                      color={interest.accent}
                    />
                  </View>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={19} color={theme.colors.primary} />
                  ) : (
                    <View style={[styles.emptyCheck, { borderColor: theme.colors.borderStrong }]} />
                  )}
                </View>
                <AppText variant="labelStrong" numberOfLines={1}>
                  {interest.label}
                </AppText>
                <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={2}>
                  {interest.description}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
      <AppText variant="caption" color={theme.colors.textMuted}>
        Interests shape local ordering only. They do not create follower counts, ratings or
        engagement figures.
      </AppText>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  cell: { width: '47.9%' },
  card: {
    minHeight: 132,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
});
