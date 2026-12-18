import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { Avatar, ListRow } from '@/components/ui/controls';
import { FadeIn, InlineNotice } from '@/components/ui/feedback';
import { Badge, FlagRule, Screen, ScreenScroll, SectionHeader, StatBlock, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { user, status, signOut, isConfigured } = useAuth();
  const localProfile = useAppStore((s) => s.localProfile);
  const watchlist = useAppStore((s) => s.watchlist);
  const downloads = useAppStore((s) => s.downloads);
  const studyProgress = useAppStore((s) => s.studyProgress);
  const experienceMode = useAppStore((s) => s.experienceMode);
  const setExperienceMode = useAppStore((s) => s.setExperienceMode);
  const studentProfile = useAppStore((s) => s.studentProfile);

  const displayName =
    localProfile.displayName ||
    (typeof user?.user_metadata?.display_name === 'string' ? user.user_metadata.display_name : '') ||
    user?.email?.split('@')[0] ||
    'Guest';
  const isGuest = status !== 'authenticated' || !user;
  const lessonsDone = Object.values(studyProgress).filter((p) => p.completed).length;

  const go = (href: string) => router.push(href as never);

  return (
    <Screen edges={['top']}>
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <AppText variant="eyebrow" color={theme.colors.textMuted}>
              {t('tabs.profile')}
            </AppText>
            <AppText variant="h1">{displayName}</AppText>
          </View>
          <IconButton
            icon="settings-outline"
            label="Settings"
            variant="surface"
            onPress={() => router.push('/(app)/settings')}
          />
        </View>

        <FadeIn>
          <SurfaceCard style={styles.profileCard} padded={false}>
            <View style={styles.profileRow}>
              <Avatar name={displayName} uri={localProfile.avatarUri} size={64} ring />
              <View style={styles.profileCopy}>
                {isGuest ? (
                  <>
                    <AppText variant="title">{t('profile.guest.title')}</AppText>
                    <AppText variant="caption" color={theme.colors.textMuted}>
                      {isConfigured ? t('profile.guest.body') : 'You are browsing as a guest. Sign-in is not connected in this build, so your library stays on this device.'}
                    </AppText>
                    <View style={styles.guestActions}>
                      <Button label={t('profile.guest.signIn')} size="sm" onPress={() => router.push('/(auth)/login')} style={{ alignSelf: 'flex-start' }} />
                      <Button label={t('profile.guest.register')} size="sm" variant="secondary" onPress={() => router.push('/(auth)/register')} />
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.nameRow}>
                      <AppText variant="title" numberOfLines={1}>{displayName}</AppText>
                      <Badge label="SIGNED IN" tone="lime" />
                    </View>
                    <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                      {user?.email ?? ''}
                    </AppText>
                    <AppText variant="caption" color={theme.colors.textMuted}>
                      Sync activates when the mobile catalogue schema is installed.
                    </AppText>
                  </>
                )}
              </View>
            </View>
            <View style={[styles.statsDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statsRow}>
              <StatBlock value={watchlist.length} label={t('profile.stats.watchlist')} />
              <StatBlock value={downloads.filter((d) => d.status === 'complete').length} label={t('profile.stats.downloads')} />
              <StatBlock value={lessonsDone} label={t('profile.stats.lessons')} />
            </View>
          </SurfaceCard>
        </FadeIn>

        {!isConfigured ? (
          <InlineNotice
            tone="warning"
            title="Local preview mode"
            body="This build has no Supabase project configured. Your watchlist, progress and preferences are saved on this device only."
          />
        ) : null}

        <View>
          <SectionHeader eyebrow="Experience" title="Entertainment & Study" />
          <SurfaceCard style={styles.modeCard}>
            <AppText variant="labelStrong">
              {experienceMode === 'study' ? 'Study Mode is active' : 'Entertainment is active'}
            </AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {experienceMode === 'study'
                ? 'Your tabs show your student dashboard, subjects, lessons and pathways. Switch back any time — same account, nothing is duplicated.'
                : 'Switch to Study Mode for your student dashboard, or stay here to browse films, music, podcasts and sport.'}
            </AppText>
            <View style={styles.modeActions}>
              <Button
                label="Entertainment"
                size="sm"
                variant={experienceMode === 'entertainment' ? 'primary' : 'secondary'}
                icon="play-circle-outline"
                onPress={() => {
                  setExperienceMode('entertainment');
                }}
              />
              <Button
                label="Study"
                size="sm"
                variant={experienceMode === 'study' ? 'primary' : 'secondary'}
                icon="school-outline"
                onPress={() => {
                  setExperienceMode('study');
                  router.replace('/(app)/(tabs)/study');
                }}
              />
            </View>
            {experienceMode === 'study' ? (
              <AppText variant="caption" color={theme.colors.textMuted}>
                {[
                  studentProfile.curriculumId === 'cambridge' ? 'Cambridge' : 'ZIMSEC',
                  studentProfile.subjectIds.length
                    ? `${studentProfile.subjectIds.length} chosen subject${studentProfile.subjectIds.length === 1 ? '' : 's'}`
                    : 'Choose subjects in Study',
                  studentProfile.schoolName,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            ) : null}
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Your space" title={t('profile.menu')} />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <MenuRow icon="bookmark-outline" title={t('watchlist.title')} body={`${watchlist.length} saved item${watchlist.length === 1 ? '' : 's'}`} onPress={() => go('/(app)/watchlist')} />
            <Divider />
            <MenuRow icon="library-outline" title={t('library.title')} body="Saved lessons, progress and downloads" onPress={() => go('/(app)/library')} />
            <Divider />
            <MenuRow icon="arrow-down-circle-outline" title={t('downloads.title')} body={`${downloads.length} download${downloads.length === 1 ? '' : 's'}`} onPress={() => go('/(app)/downloads')} />
            <Divider />
            <MenuRow icon="notifications-outline" title={t('notifications.title')} body="Releases, creators and downloads" onPress={() => go('/(app)/notifications')} />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="Create" title="Creator tools" />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <MenuRow
              icon="sparkles-outline"
              title={t('profile.creator')}
              body={t('profile.creatorBody')}
              onPress={() => go('/(app)/creator')}
            />
            <Divider />
            <MenuRow icon="bag-handle-outline" title={t('dest.market')} body="Cart and orders" onPress={() => go('/(app)/market/cart')} />
          </SurfaceCard>
        </View>

        <View>
          <SectionHeader eyebrow="App" title={t('profile.settings')} />
          <SurfaceCard padded={false} style={styles.menuCard}>
            <MenuRow icon="color-palette-outline" title={t('settings.appearance')} body={t('settings.appearanceBody')} onPress={() => go('/(app)/settings')} />
            <Divider />
            <MenuRow icon="language-outline" title={t('settings.language')} body={t('settings.languageBody')} onPress={() => go('/(app)/settings/language')} />
            <Divider />
            <MenuRow icon="play-circle-outline" title={t('settings.playback')} body={t('settings.playbackBody')} onPress={() => go('/(app)/settings/playback')} />
            <Divider />
            <MenuRow icon="shield-checkmark-outline" title={t('settings.privacy')} body="Visibility, blocking and recommendations" onPress={() => go('/(app)/settings/privacy')} />
            <Divider />
            <MenuRow icon="information-circle-outline" title={t('settings.about')} body={t('settings.aboutBody')} onPress={() => go('/(app)/settings/about')} />
          </SurfaceCard>
        </View>

        {!isGuest ? (
          <Button
            label={t('settings.signOut')}
            variant="danger"
            icon="log-out-outline"
            onPress={() => void signOut()}
          />
        ) : (
          <Button
            label={t('common.signIn')}
            variant="secondary"
            icon="log-in-outline"
            onPress={() => router.push('/(auth)/login')}
          />
        )}

        <View style={styles.footer}>
          <FlagRule height={3} />
          <AppText variant="monoSmall" color={theme.colors.textMuted} align="center">
            ZIMFLIX · PRE-LAUNCH · v0.1.0
          </AppText>
        </View>
      </ScreenScroll>
    </Screen>
  );
}

function MenuRow({
  icon,
  title,
  body,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body?: string;
  onPress: () => void;
}) {
  return <ListRow icon={icon} title={title} body={body} onPress={onPress} />;
}

function Divider() {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border, marginLeft: spacing.lg }} />;
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerCopy: { flex: 1, gap: 3 },
  profileCard: { padding: spacing.lg, overflow: 'hidden' },
  profileRow: { flexDirection: 'row', gap: spacing.md },
  profileCopy: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  guestActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  statsDivider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  menuCard: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  modeCard: { gap: spacing.sm },
  modeActions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  footer: { gap: spacing.sm, marginTop: spacing.xs },
});
