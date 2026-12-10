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
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/theme/theme-provider';
import { layout, spacing } from '@/theme/tokens';
import { FlagRule } from '@/components/ui/screen';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  onBack,
  showFlag = true,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  onBack?: () => void;
  showFlag?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/(onboarding)/welcome')))}
            style={[styles.back, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
          </Pressable>
          <BrandMark size={26} />
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heading}>
            <AppText variant="h1">{title}</AppText>
            {subtitle ? (
              <AppText variant="body" color={theme.colors.textSecondary}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {children}
          {footer}
        </ScrollView>

        {showFlag ? (
          <View style={styles.flag}>
            <FlagRule height={3} />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerHeight,
    gap: spacing.sm,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { flex: 1 },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  heading: { gap: spacing.xs, marginBottom: spacing.xs },
  flag: { paddingHorizontal: 0 },
});
