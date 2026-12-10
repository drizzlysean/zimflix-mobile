import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard, ToggleRow } from '@/components/ui/controls';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import type { AccessibilityPreferences } from '@/types/app';

export default function AccessibilitySettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const accessibility = useAppStore((s) => s.accessibility);
  const updateAccessibility = useAppStore((s) => s.updateAccessibility);

  const motionOptions: {
    value: AccessibilityPreferences['reduceMotion'];
    title: string;
    body: string;
    icon: ComponentProps<typeof Ionicons>['name'];
  }[] = [
    { value: 'system', title: t('settings.accessibility.motionSystem'), body: 'Follows Android reduced-motion settings.', icon: 'phone-portrait-outline' },
    { value: 'always', title: t('settings.accessibility.motionAlways'), body: 'Calm transitions everywhere in Zimflix.', icon: 'leaf-outline' },
    { value: 'never', title: t('settings.accessibility.motionNever'), body: 'Full animation, unless the players need it.', icon: 'sparkles-outline' },
  ];

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.accessibility')} eyebrow={t('settings.accessibilityBody')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View>
          <SectionHeader eyebrow="Motion" title={t('settings.accessibility.motion')} />
          <View style={styles.choiceList}>
            {motionOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                title={option.title}
                body={option.body}
                icon={option.icon}
                selected={accessibility.reduceMotion === option.value}
                onPress={() => updateAccessibility({ reduceMotion: option.value })}
              />
            ))}
          </View>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.hint}>
            The Zimflix loader, hero motion and sheet transitions respect this choice immediately.
          </AppText>
        </View>

        <View>
          <SectionHeader eyebrow="Feedback" title="Touch & text" />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            <ToggleRow
              icon="hand-left-outline"
              title={t('settings.accessibility.haptics')}
              body="Subtle taps confirm selections and playback actions."
              value={accessibility.haptics}
              onValueChange={(value) => updateAccessibility({ haptics: value })}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <ToggleRow
              icon="text-outline"
              title={t('settings.accessibility.largerText')}
              body="Uses larger type across the app. System font scaling always applies."
              value={accessibility.largerText}
              onValueChange={(value) => updateAccessibility({ largerText: value })}
            />
          </SurfaceCard>
        </View>

        <SurfaceCard>
          <AppText variant="labelStrong">Screen reader support</AppText>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.bodyText}>
            Every control has a spoken label, the player announces play/pause and seek actions, and
            empty states explain themselves instead of relying on colour alone.
          </AppText>
        </SurfaceCard>

        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  choiceList: { gap: spacing.sm },
  hint: { marginTop: spacing.sm },
  toggleCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  bodyText: { marginTop: 4 },
});
