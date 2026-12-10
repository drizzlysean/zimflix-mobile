import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Chip, HorizontalChips, ListRow, ProgressBar, SearchField } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { getCurriculum, getQualification, getSubject } from '@/data/study';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchStudyLessons } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

export default function SubjectScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');

  const subject = getSubject(subjectId);
  const curriculum = subject ? getCurriculum(subject.curriculumId) : undefined;
  const qualification = subject ? getQualification(subject.qualificationId) : undefined;

  const studyProgress = useAppStore((s) => s.studyProgress);

  const lessonsQuery = useQuery({
    queryKey: ['study-lessons', subjectId],
    queryFn: () => fetchStudyLessons(subjectId, 30),
    enabled: Boolean(subjectId) && isSupabaseConfigured,
    staleTime: 60_000,
  });

  const lessons = useMemo(() => {
    let list = lessonsQuery.data ?? [];
    if (topic !== 'all') list = list.filter((l) => l.topicId === topic);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((l) => l.title.toLowerCase().includes(q));
    return list;
  }, [lessonsQuery.data, topic, query]);

  const topics = useMemo(() => {
    const seen = new Map<string, string>();
    for (const lesson of lessonsQuery.data ?? []) {
      if (lesson.topicId) seen.set(lesson.topicId, lesson.topicId.replace(/-/g, ' '));
    }
    return [...seen.entries()];
  }, [lessonsQuery.data]);

  const subjectProgress = useMemo(() => {
    const entries = Object.values(studyProgress).filter((p) => p.subjectId === subjectId);
    if (!entries.length) return 0;
    return Math.round(entries.reduce((sum, p) => sum + p.progress, 0) / entries.length);
  }, [studyProgress, subjectId]);

  if (!subject) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('study.title')} eyebrow="Study" />
        <View style={styles.pad}>
          <EmptyState
            icon="school-outline"
            title="Subject not found"
            body="This subject is not in the ZIMSEC or Cambridge pathway list."
            actionLabel="Back to Study"
            onAction={() => router.replace('/(app)/(tabs)/study')}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <PageHeader title={subject.name} eyebrow={[curriculum?.shortName, qualification?.shortName].filter(Boolean).join(' · ')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SurfaceCard style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Badge label={subject.category.toUpperCase()} tone="gold" />
            <Badge label={(qualification?.shortName ?? '').toUpperCase()} tone="lime" />
          </View>
          <AppText variant="h2">{subject.name}</AppText>
          <AppText variant="caption" color={theme.colors.textSecondary}>
            {curriculum?.name} · {qualification?.name}
          </AppText>
          <ProgressBar progress={subjectProgress} height={6} />
          <AppText variant="caption" color={theme.colors.textMuted}>
            {subjectProgress > 0 ? `${subjectProgress}% complete on this device` : 'Not started yet'}
          </AppText>
        </SurfaceCard>

        <SearchField value={query} onChangeText={setQuery} placeholder={`Search ${subject.name} lessons`} />

        {topics.length > 0 ? (
          <HorizontalChips>
            <Chip label={t('common.all')} selected={topic === 'all'} onPress={() => setTopic('all')} />
            {topics.map(([id, label]) => (
              <Chip key={id} label={label} selected={topic === id} onPress={() => setTopic(id)} />
            ))}
          </HorizontalChips>
        ) : null}

        {lessonsQuery.isLoading ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={76} radiusValue={16} />
            ))}
          </View>
        ) : lessonsQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Lessons could not be loaded"
            body="Check your connection and try again."
            actionLabel={t('common.retry')}
            onAction={() => void lessonsQuery.refetch()}
          />
        ) : lessons.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title={t('study.noLessons')}
            body={
              query || topic !== 'all'
                ? 'No published lessons match this filter.'
                : isSupabaseConfigured
                  ? t('study.noLessonsBody')
                  : 'The lesson library connects when the catalogue backend is active. Subjects and progress tracking already work on this device.'
            }
            actionLabel={query || topic !== 'all' ? 'Clear filters' : undefined}
            onAction={() => {
              setQuery('');
              setTopic('all');
            }}
            secondaryLabel="Back to Study"
            onSecondary={() => router.replace('/(app)/(tabs)/study')}
          />
        ) : (
          <View>
            <SectionHeader eyebrow="Lesson library" title={`${lessons.length} lesson${lessons.length === 1 ? '' : 's'}`} />
            <SurfaceCard padded={false} style={styles.lessonCard}>
              {lessons.map((lesson, index) => {
                const progress = studyProgress[lesson.id];
                return (
                  <View key={lesson.id}>
                    {index > 0 ? <View style={[styles.rowDivider, { backgroundColor: theme.colors.border }]} /> : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${lesson.title}${progress?.completed ? ', completed' : ''}`}
                      onPress={() =>
                        router.push({ pathname: '/(app)/study/lesson/[lessonId]', params: { lessonId: lesson.id } })
                      }
                      style={({ pressed }) => [styles.lessonRow, pressed && { opacity: 0.7 }]}
                    >
                      <View style={[styles.lessonIcon, { backgroundColor: progress?.completed ? theme.colors.successSoft : theme.colors.primarySoft }]}>
                        <Ionicons
                          name={progress?.completed ? 'checkmark' : 'play-outline'}
                          size={18}
                          color={progress?.completed ? theme.colors.success : theme.colors.primary}
                        />
                      </View>
                      <View style={styles.lessonCopy}>
                        <AppText variant="labelStrong" numberOfLines={2}>
                          {lesson.title}
                        </AppText>
                        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                          {[lesson.topicId?.replace(/-/g, ' '), lesson.durationSeconds ? formatDuration(lesson.durationSeconds) : undefined]
                            .filter(Boolean)
                            .join(' · ') || 'Lesson'}
                        </AppText>
                        {(progress?.progress ?? 0) > 0 ? <ProgressBar progress={progress!.progress} height={3} /> : null}
                      </View>
                      <Ionicons name="chevron-forward" size={17} color={theme.colors.textMuted} />
                    </Pressable>
                  </View>
                );
              })}
            </SurfaceCard>
          </View>
        )}

        <ListRow
          icon="bookmark-outline"
          title={t('study.saved')}
          body="Saved lessons live in your Library"
          onPress={() => router.push('/(app)/library')}
        />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  pad: { padding: spacing.lg },
  heroCard: { gap: spacing.sm },
  heroTop: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  skeletons: { gap: spacing.sm },
  lessonCard: { paddingHorizontal: spacing.md },
  rowDivider: { height: StyleSheet.hairlineWidth, marginLeft: 60 },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  lessonIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  lessonCopy: { flex: 1, gap: 3 },
});
