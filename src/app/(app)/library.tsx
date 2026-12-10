import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { PosterCard } from '@/components/ui/cards';
import { ListRow, ProgressBar } from '@/components/ui/controls';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { getSubject } from '@/data/study';
import { formatDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function LibraryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const watchlist = useAppStore((s) => s.watchlist);
  const watchProgress = useAppStore((s) => s.watchProgress);
  const studyProgress = useAppStore((s) => s.studyProgress);
  const savedLessons = useAppStore((s) => s.savedLessons);
  const downloads = useAppStore((s) => s.downloads);

  const continueWatching = Object.values(watchProgress).slice(0, 8);
  const lessonEntries = Object.values(studyProgress);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('library.title')} eyebrow="Saved on this device" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        {watchlist.length === 0 && continueWatching.length === 0 && lessonEntries.length === 0 && savedLessons.length === 0 && downloads.length === 0 ? (
          <EmptyState
            showMark
            title={t('library.empty.title')}
            body={t('library.empty.body')}
            actionLabel="Discover content"
            onAction={() => router.push('/(app)/(tabs)/discover')}
            secondaryLabel="Open Study"
            onSecondary={() => router.push('/(app)/(tabs)/study')}
          />
        ) : (
          <>
            {continueWatching.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Resume" title={t('home.continueWatching')} actionLabel={t('common.seeAll')} onAction={() => router.push('/(app)/watchlist')} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                  {continueWatching.map((item) => (
                    <PosterCard
                      key={item.contentId}
                      item={{
                        id: item.contentId,
                        title: item.title,
                        subtitle: item.episodeLabel ?? formatDate(item.updatedAt),
                        imageUrl: item.posterUrl,
                        progress: item.durationSeconds > 0 ? (item.positionSeconds / item.durationSeconds) * 100 : 0,
                      }}
                      onPress={() => router.push({ pathname: '/(app)/play/[id]', params: { id: item.titleId } })}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {lessonEntries.length > 0 || savedLessons.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Study" title={t('study.progress')} />
                <SurfaceCard padded={false} style={styles.card}>
                  {lessonEntries.slice(0, 6).map((entry, index) => {
                    const subject = entry.subjectId ? getSubject(entry.subjectId) : undefined;
                    return (
                      <View key={entry.lessonId}>
                        {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                        <ListRow
                          icon={entry.completed ? 'checkmark-circle-outline' : 'play-circle-outline'}
                          title={subject?.name ? `${subject.name} lesson` : 'Saved lesson'}
                          body={`${entry.progress}% complete · ${formatDate(entry.updatedAt)}`}
                          onPress={() => router.push({ pathname: '/(app)/study/lesson/[lessonId]', params: { lessonId: entry.lessonId } })}
                          right={<View style={styles.miniProgress}><ProgressBar progress={entry.progress} height={3} /></View>}
                        />
                      </View>
                    );
                  })}
                  {savedLessons.length > lessonEntries.length ? (
                    <ListRow
                      icon="bookmark-outline"
                      title={`${savedLessons.length} saved lesson${savedLessons.length === 1 ? '' : 's'}`}
                      body="Open to continue studying"
                      onPress={() => router.push('/(app)/(tabs)/study')}
                    />
                  ) : null}
                </SurfaceCard>
              </View>
            ) : null}

            {watchlist.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Saved" title={t('watchlist.title')} actionLabel={t('common.seeAll')} onAction={() => router.push('/(app)/watchlist')} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                  {watchlist.slice(0, 8).map((item) => (
                    <PosterCard
                      key={item.titleId}
                      item={{ id: item.titleId, title: item.title, subtitle: item.meta, imageUrl: item.posterUrl }}
                      onPress={() => router.push({ pathname: '/(app)/play/[id]', params: { id: item.titleId } })}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {downloads.length > 0 ? (
              <View>
                <SectionHeader eyebrow="Offline" title={t('downloads.title')} actionLabel={t('common.seeAll')} onAction={() => router.push('/(app)/downloads')} />
                <SurfaceCard padded={false} style={styles.card}>
                  {downloads.slice(0, 4).map((download, index) => (
                    <View key={download.id}>
                      {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                      <ListRow
                        icon={download.kind === 'audio' ? 'musical-notes-outline' : 'arrow-down-circle-outline'}
                        title={download.title}
                        body={`${download.status === 'complete' ? 'Downloaded' : download.status} · ${Math.round(download.progress)}%`}
                        onPress={() => router.push('/(app)/downloads')}
                      />
                    </View>
                  ))}
                </SurfaceCard>
              </View>
            ) : null}
          </>
        )}

        <View style={styles.shortcuts}>
          <AppText variant="labelStrong" color={theme.colors.textMuted}>
            Quick links
          </AppText>
          <View style={styles.shortcutRow}>
            <Shortcut icon="bookmark-outline" label={t('watchlist.title')} onPress={() => router.push('/(app)/watchlist')} />
            <Shortcut icon="arrow-down-circle-outline" label={t('downloads.title')} onPress={() => router.push('/(app)/downloads')} />
            <Shortcut icon="school-outline" label={t('study.title')} onPress={() => router.push('/(app)/(tabs)/study')} />
          </View>
        </View>
      </ScreenScroll>
    </Screen>
  );
}

function Shortcut({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.shortcut, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, opacity: pressed ? 0.75 : 1 }]}
    >
      <Ionicons name={icon} size={19} color={theme.colors.primary} />
      <AppText variant="caption">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  card: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  miniProgress: { width: 56 },
  shortcuts: { gap: spacing.sm },
  shortcutRow: { flexDirection: 'row', gap: spacing.sm },
  shortcut: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 5,
  },
});
