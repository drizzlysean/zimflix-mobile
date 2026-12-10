import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/theme/theme-provider';
import { layout, radius, spacing } from '@/theme/tokens';
import { FlagRule } from '@/components/ui/screen';

export function OnboardingScaffold({
  step,
  total = 4,
  eyebrow,
  title,
  body,
  children,
  footer,
  onBack,
  scroll = true,
  showSkip = false,
  onSkip,
  skipLabel = 'Skip',
}: {
  step: number;
  total?: number;
  eyebrow?: string;
  title: string;
  body?: string;
  children?: ReactNode;
  footer: ReactNode;
  onBack?: () => void;
  scroll?: boolean;
  showSkip?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
}) {
  const theme = useTheme();
  const background =
    theme.scheme === 'dark'
      ? (['#0A3C22', '#061C11', '#070B08'] as const)
      : (['#E9F7E7', '#F6FAF5', '#F6FAF5'] as const);
  const textColor = theme.scheme === 'dark' ? '#F3F7F1' : theme.colors.text;
  const mutedColor = theme.scheme === 'dark' ? '#A8C3B0' : theme.colors.textMuted;

  const content = (
    <>
      <View style={styles.stepRow}>
        <AppText variant="eyebrow" color={mutedColor}>
          {eyebrow ?? `Step ${String(step).padStart(2, '0')} of ${String(total).padStart(2, '0')}`}
        </AppText>
        <View style={styles.progress}>
          {Array.from({ length: total }, (_, index) => (
            <View
              key={index}
              style={[
                styles.progressSegment,
                {
                  backgroundColor:
                    index < step
                      ? theme.scheme === 'dark'
                        ? '#75F044'
                        : theme.colors.primary
                      : theme.scheme === 'dark'
                        ? 'rgba(243,247,241,0.16)'
                        : 'rgba(6,59,32,0.14)',
                },
              ]}
            />
          ))}
        </View>
      </View>
      <View style={styles.headingBlock}>
        <AppText variant="h1" color={textColor}>
          {title}
        </AppText>
        {body ? (
          <AppText variant="body" color={mutedColor} style={styles.body}>
            {body}
          </AppText>
        ) : null}
      </View>
      {children}
    </>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={background} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={styles.decor}>
        <View
          style={[
            styles.ring,
            {
              borderColor:
                theme.scheme === 'dark' ? 'rgba(117,240,68,0.16)' : 'rgba(6,59,32,0.10)',
              width: 340,
              height: 340,
              borderRadius: 170,
              top: -120,
              right: -140,
            },
          ]}
        />
        <View
          style={[
            styles.ring,
            {
              borderColor:
                theme.scheme === 'dark' ? 'rgba(212,175,55,0.18)' : 'rgba(212,175,55,0.22)',
              width: 220,
              height: 220,
              borderRadius: 110,
              bottom: 80,
              left: -120,
            },
          ]}
        />
      </View>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <View style={styles.header}>
            {onBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                hitSlop={10}
                onPress={onBack}
                style={[
                  styles.headerButton,
                  {
                    backgroundColor:
                      theme.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : theme.colors.surface,
                    borderColor:
                      theme.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : theme.colors.border,
                  },
                ]}
              >
                <Ionicons name="chevron-back" size={20} color={textColor} />
              </Pressable>
            ) : (
              <View style={styles.headerButton}>
                <BrandMark size={24} />
              </View>
            )}
            <View style={styles.headerSpacer} />
            {showSkip && onSkip ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={skipLabel}
                hitSlop={10}
                onPress={onSkip}
              >
                <AppText variant="labelStrong" color={mutedColor}>
                  {skipLabel}
                </AppText>
              </Pressable>
            ) : null}
          </View>

          {scroll ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              {content}
            </ScrollView>
          ) : (
            <View style={[styles.content, styles.flex]}>{content}</View>
          )}

          <View style={styles.footer}>{footer}</View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function WelcomeBackground({ children }: { children: ReactNode }) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0B4A28', '#063B20', '#02170C']}
        locations={[0, 0.52, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.decor}>
        <View
          style={[
            styles.ring,
            {
              borderColor: 'rgba(212,175,55,0.22)',
              width: 460,
              height: 460,
              borderRadius: 230,
              top: -170,
              right: -210,
            },
          ]}
        />
        <View
          style={[
            styles.ring,
            {
              borderColor: 'rgba(117,240,68,0.16)',
              width: 300,
              height: 300,
              borderRadius: 150,
              bottom: 40,
              left: -170,
            },
          ]}
        />
      </View>
      {children}
      <View style={styles.welcomeFlag}>
        <FlagRule height={3} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  safe: { flex: 1 },
  flex: { flex: 1 },
  decor: { ...StyleSheet.absoluteFill },
  ring: { position: 'absolute', borderWidth: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.headerHeight,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.sm,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  headerSpacer: { flex: 1 },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progress: { flexDirection: 'row', gap: 5 },
  progressSegment: {
    width: 22,
    height: 3,
    borderRadius: 2,
  },
  headingBlock: { gap: spacing.sm },
  body: { maxWidth: 460 },
  footer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  welcomeFlag: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
