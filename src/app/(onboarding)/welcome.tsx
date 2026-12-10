import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { BrandMark, BrandWordmark } from '@/components/brand/brand-mark';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FadeIn } from '@/components/ui/feedback';
import { WelcomeBackground } from '@/features/onboarding/onboarding-scaffold';
import { useTranslation } from '@/lib/i18n';
import { radius, spacing } from '@/theme/tokens';

const LIME = '#75F044';
const MINT = '#A8C3B0';

export default function WelcomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <WelcomeBackground>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <View style={styles.header}>
          <BrandWordmark width={112} tone="light" />
          <View style={styles.preLaunch}>
            <View style={styles.preLaunchDot} />
            <AppText variant="monoSmall" color={MINT}>
              PRE-LAUNCH
            </AppText>
          </View>
        </View>

        <View style={styles.center}>
          <FadeIn delay={40}>
            <View style={styles.markWrap}>
              <View style={styles.markHalo} />
              <BrandMark size={112} accessible />
            </View>
          </FadeIn>

          <FadeIn delay={140}>
            <View style={styles.flagRow}>
              <View style={[styles.flagDot, { backgroundColor: '#D71920' }]} />
              <View style={[styles.flagDot, { backgroundColor: '#FFD21F' }]} />
              <View style={[styles.flagDot, { backgroundColor: '#319208' }]} />
              <AppText variant="eyebrow" color={MINT}>
                {t('onboarding.welcome.eyebrow')}
              </AppText>
            </View>
          </FadeIn>

          <FadeIn delay={220}>
            <AppText variant="display" color="#FFFFFF" align="center" style={styles.title}>
              {t('onboarding.welcome.title')}
            </AppText>
          </FadeIn>

          <FadeIn delay={300}>
            <AppText variant="body" color={MINT} align="center" style={styles.body}>
              {t('onboarding.welcome.body')}
            </AppText>
          </FadeIn>
        </View>

        <FadeIn delay={380}>
          <View style={styles.footer}>
            <Button
              label={t('onboarding.welcome.cta')}
              onPress={() => router.push('/(onboarding)/language')}
              variant="primary"
              size="lg"
              iconRight="arrow-forward"
              fullWidth
              style={styles.cta}
            />
            <View style={styles.signInRow}>
              <AppText variant="caption" color={MINT}>
                Already have an account?
              </AppText>
              <Button
                label={t('common.signIn')}
                variant="ghost"
                size="sm"
                onPress={() => router.push('/(auth)/login')}
              />
            </View>
            <AppText variant="caption" color="rgba(168,195,176,0.72)" align="center">
              Streaming, Study, Music and Market are in development. No titles, prices or
              audience figures are shown until they are real.
            </AppText>
          </View>
        </FadeIn>
      </SafeAreaView>
    </WelcomeBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    minHeight: 56,
  },
  preLaunch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(168,195,176,0.28)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  preLaunchDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: LIME,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  markWrap: {
    width: 152,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  markHalo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.28)',
    backgroundColor: 'rgba(212,175,55,0.05)',
  },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  flagDot: { width: 6, height: 6, borderRadius: 3 },
  title: {
    maxWidth: 420,
  },
  body: {
    maxWidth: 390,
    marginTop: spacing.xs,
  },
  footer: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  cta: {},
  signInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: -6,
  },
});
