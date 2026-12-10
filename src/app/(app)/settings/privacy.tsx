import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceCard, ListRow, ToggleRow } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function PrivacySettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const privacy = useAppStore((s) => s.privacy);
  const updatePrivacy = useAppStore((s) => s.updatePrivacy);
  const blockedAccounts = useAppStore((s) => s.blockedAccounts);
  const toggleBlockedAccount = useAppStore((s) => s.toggleBlockedAccount);
  const [note, setNote] = useState<string | null>(null);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('settings.privacy')} eyebrow="Your data, understood" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View>
          <SectionHeader eyebrow="Profile" title={t('settings.privacy.visibility')} />
          <View style={styles.choiceList}>
            <ChoiceCard
              title={t('settings.privacy.public')}
              body="Other members can find your display name once profiles exist."
              icon="people-outline"
              selected={privacy.visibility === 'public'}
              onPress={() => updatePrivacy({ visibility: 'public' })}
            />
            <ChoiceCard
              title={t('settings.privacy.private')}
              body="Your profile stays hidden from discovery surfaces."
              icon="lock-closed-outline"
              selected={privacy.visibility === 'private'}
              onPress={() => updatePrivacy({ visibility: 'private' })}
            />
          </View>
        </View>

        <View>
          <SectionHeader eyebrow="Activity" title="Sharing & personalisation" />
          <SurfaceCard padded={false} style={styles.toggleCard}>
            <ToggleRow
              icon="pulse-outline"
              title={t('settings.privacy.activity')}
              value={privacy.activityStatus}
              onValueChange={(value) => updatePrivacy({ activityStatus: value })}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <ToggleRow
              icon="sparkles-outline"
              title={t('settings.privacy.recommendations')}
              body={t('settings.privacy.recommendationsBody')}
              value={privacy.personalisedRecommendations}
              onValueChange={(value) => updatePrivacy({ personalisedRecommendations: value })}
            />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Safety" title={t('settings.blocked')} />
          {blockedAccounts.length === 0 ? (
            <SurfaceCard>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {t('settings.blockedBody')} Accounts you block from Shorts or comments appear here.
              </AppText>
            </SurfaceCard>
          ) : (
            <SurfaceCard padded={false} style={styles.toggleCard}>
              {blockedAccounts.map((accountId, index) => (
                <View key={accountId}>
                  {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                  <ListRow
                    icon="ban-outline"
                    title={accountId}
                    body="Blocked on this device"
                    right={
                      <Button
                        label="Unblock"
                        size="sm"
                        variant="secondary"
                        onPress={() => toggleBlockedAccount(accountId)}
                      />
                    }
                  />
                </View>
              ))}
            </SurfaceCard>
          )}
        </View>

        {note ? <InlineNotice tone="success" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <SurfaceCard>
          <AppText variant="labelStrong">What Zimflix stores</AppText>
          <AppText variant="caption" color={theme.colors.textMuted} style={styles.bodyText}>
            Preferences, watchlist, progress and downloads live on this device. Signed-in sessions use
            the encrypted secure store. Server sync activates only when the backend schema is
            installed — nothing is uploaded in the meantime.
          </AppText>
          <Button
            label="Read the draft Privacy Policy"
            size="sm"
            variant="ghost"
            onPress={() => router.push({ pathname: '/(app)/legal/[doc]', params: { doc: 'privacy' } })}
            style={{ alignSelf: 'flex-start', marginTop: spacing.sm }}
          />
        </SurfaceCard>

        <Button
          label={t('common.save')}
          onPress={() => {
            setNote('Privacy preferences saved on this device.');
          }}
        />
        <Button label={t('common.done')} variant="secondary" onPress={() => router.back()} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  choiceList: { gap: spacing.sm },
  toggleCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  bodyText: { marginTop: 4 },
});
