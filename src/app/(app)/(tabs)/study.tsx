import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/button';
import { Chip, HorizontalChips, ProgressBar } from '@/components/ui/controls';
import { EmptyState, FadeIn, InlineNotice } from '@/components/ui/feedback';
import { Badge, FlagRule, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import {
  CURRICULA,
  POPULAR_SUBJECT_IDS,
  getQualificationsFor,
  getSubject,
  getSubjectsFor,
  type CurriculumId,
} from '@/data/study';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function StudyScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const studentProfile = useAppStore((s) => s.studentProfile);
  const setExperienceMode = useAppStore((s) => s.setExperienceMode);
  const [curriculum, setCurriculum] = useState<CurriculumId>(studentProfile.curriculumId ?? 'zimsec');
  const [qualification, setQualification] = useState<string>(
    studentProfile.qualificationId ?? 'zimsec-o-level',
  );
  const studyProgress = useAppStore((s) => s.studyProgress);
  const savedLessons = useAppStore((s) => s.savedLessons);

  const qualifications = useMemo(() => getQualificationsFor(curriculum), [curriculum]);
  const subjects = useMemo(
    () => getSubjectsFor(curriculum, qualification || undefined),
    [curriculum, qualification],
  );
  const popular = useMemo(
    () => POPULAR_SUBJECT_IDS.map(getSubject).filter(Boolean),
    [],
  );

  const progressValues = Object.values(studyProgress);
  const completedCount = progressValues.filter((p) => p.completed).length;
  const overall = progressValues.length
    ? Math.round(progressValues.reduce((sum, p) => sum + p.progress, 0) / progressValues.length)
    : 0;

  const chooseCurriculum = (id: CurriculumId) => {
    setCurriculum(id);
    const first = getQualificationsFor(id)[0];
    setQualification(first?.id ?? '');
  };

  const openSubject = (id: string) => {
    router.push({ pathname: '/(app)/study/[subjectId]', params: { subjectId: id } });
  };

  return (
    <Screen edges={['top']}>
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <AppText variant="eyebrow" color={theme.colors.textMuted}>
              STUDY MODE · ZIMSEC · Cambridge
            </AppText>
            <AppText variant="h1">{t('study.title')}</AppText>
            <AppText variant="body" color={theme.colors.textSecondary}>
              {t('study.subtitle')}
            </AppText>
          </View>
          <IconButton
            icon="notifications-outline"
            label="Notifications"
            variant="surface"
            onPress={() => router.push('/(app)/notifications')}
          />
        </View>

        <FadeIn>
          <SurfaceCard style={styles.modeCard}>
            <View style={styles.modeRow}>
              <View style={styles.modeCopy}>
                <AppText variant="labelStrong">You are in Study Mode</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  {[
                    studentProfile.curriculumId === 'cambridge' ? 'Cambridge' : 'ZIMSEC',
                    studentProfile.subjectIds.length
                      ? `${studentProfile.subjectIds.length} subject${studentProfile.subjectIds.length === 1 ? '' : 's'} chosen`
                      : 'No subjects chosen yet',
                    studentProfile.schoolName,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch to Entertainment"
                onPress={() => {
                  setExperienceMode('entertainment');
                  router.replace('/(app)/(tabs)');
                }}
                style={({ pressed }) => [
                  styles.modeButton,
                  { borderColor: theme.colors.borderStrong, opacity: pressed ? 0.75 : 1 },
                ]}
              >
                <AppText variant="labelStrong">Entertainment</AppText>
              </Pressable>
            </View>
          </SurfaceCard>
        </FadeIn>

        <FadeIn>
          <SurfaceCard style={styles.progressCard}>
            <View style={styles.progressHead}>
              <View>
                <AppText variant="eyebrow" color={theme.colors.textMuted}>
                  {t('study.progress')}
                </AppText>
                <AppText variant="h3">
                  {progressValues.length === 0 ? t('study.progress.empty') : `${completedCount} lesson${completedCount === 1 ? '' : 's'} completed`}
                </AppText>
              </View>
              <AppText variant="h2" color={theme.colors.primary}>
                {overall}%
              </AppText>
            </View>
            <ProgressBar progress={overall} height={6} />
            <View style={styles.progressMeta}>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {savedLessons.length} saved lesson{savedLessons.length === 1 ? '' : 's'}
              </AppText>
              <AppText variant="caption" color={theme.colors.textMuted}>
                Progress stays on this device until sync is configured
              </AppText>
            </View>
          </SurfaceCard>
        </FadeIn>

        <View>
          <SectionHeader eyebrow="Pathways" title={t('study.curricula')} />
          <View style={styles.curriculumRow}>
            {CURRICULA.map((c) => {
              const active = c.id === curriculum;
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={c.name}
                  onPress={() => chooseCurriculum(c.id)}
                  style={({ pressed }) => [
                    styles.curriculumCard,
                    {
                      backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Badge label={c.shortName.toUpperCase()} tone={c.accent === 'gold' ? 'gold' : 'lime'} />
                  <AppText variant="title">{c.name}</AppText>
                  <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={2}>
                    {c.description}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <HorizontalChips>
          {qualifications.map((q) => (
            <Chip
              key={q.id}
              label={q.shortName}
              selected={qualification === q.id}
              onPress={() => setQualification(q.id)}
            />
          ))}
          <Chip label={t('common.all')} selected={!qualification} onPress={() => setQualification('')} />
        </HorizontalChips>

        <View>
          <SectionHeader
            eyebrow={t('study.grade')}
            title={`${subjects.length} ${t('study.subjects')}`}
          />
          <View style={styles.subjectGrid}>
            {subjects.map((subject) => {
              const lessonProgress = Object.values(studyProgress).filter(
                (p) => p.subjectId === subject.id,
              );
              const pct = lessonProgress.length
                ? Math.round(lessonProgress.reduce((s, p) => s + p.progress, 0) / lessonProgress.length)
                : 0;
              return (
                <Pressable
                  key={subject.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${subject.name}, ${subject.category}`}
                  onPress={() => openSubject(subject.id)}
                  style={({ pressed }) => [
                    styles.subjectCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <View style={styles.subjectTop}>
                    <View
                      style={[
                        styles.subjectIcon,
                        { backgroundColor: theme.colors.primarySoft },
                      ]}
                    >
                      <Ionicons name="book-outline" size={17} color={theme.colors.primary} />
                    </View>
                    <AppText variant="monoSmall" color={theme.colors.textMuted}>
                      {subject.category.toUpperCase()}
                    </AppText>
                  </View>
                  <AppText variant="labelStrong" numberOfLines={2}>
                    {subject.name}
                  </AppText>
                  {pct > 0 ? (
                    <ProgressBar progress={pct} height={3} />
                  ) : (
                    <AppText variant="caption" color={theme.colors.textMuted}>
                      Not started
                    </AppText>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {popular.length > 0 ? (
          <View>
            <SectionHeader eyebrow="Start here" title={t('study.popular')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularRow}>
              {popular.map((subject) =>
                subject ? (
                  <Pressable
                    key={subject.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${subject.name}`}
                    onPress={() => openSubject(subject.id)}
                    style={({ pressed }) => [
                      styles.popularCard,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.border,
                        opacity: pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <AppText variant="monoSmall" color={theme.colors.goldText}>
                      POPULAR
                    </AppText>
                    <AppText variant="title" numberOfLines={2}>
                      {subject.name}
                    </AppText>
                    <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                      {subject.curriculumId === 'zimsec' ? 'ZIMSEC' : 'Cambridge'} · {subject.category}
                    </AppText>
                  </Pressable>
                ) : null,
              )}
            </ScrollView>
          </View>
        ) : null}

        <EmptyState
          icon="school-outline"
          title={t('study.noLessons')}
          body={t('study.noLessonsBody')}
          compact
        />
        <InlineNotice
          tone="info"
          title="How Study is organised"
          body="Curriculum → qualification → subject → topic, with media and resources attached only when an educator publishes them. Tap any subject to see its lesson surface."
        />
        <FlagRule height={3} />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerCopy: { flex: 1, gap: 4 },
  progressCard: { gap: spacing.md },
  modeCard: { padding: spacing.md },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  modeCopy: { flex: 1, gap: 2 },
  modeButton: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  progressHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.md },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  curriculumRow: { flexDirection: 'row', gap: spacing.sm },
  curriculumCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 5,
  },
  subjectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  subjectCard: {
    width: '48%',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: 118,
  },
  subjectTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subjectIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularRow: { gap: spacing.sm, paddingRight: spacing.lg },
  popularCard: {
    width: 196,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
});
