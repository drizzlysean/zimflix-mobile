import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { Chip, HorizontalChips, ProgressBar } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { getSubject } from '@/data/study';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchStudyLesson } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { startMediaDownload } from '@/services/downloads';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function LessonScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const [note, setNote] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const studyProgress = useAppStore((s) => s.studyProgress);
  const upsertStudyProgress = useAppStore((s) => s.upsertStudyProgress);
  const savedLessons = useAppStore((s) => s.savedLessons);
  const toggleSavedLesson = useAppStore((s) => s.toggleSavedLesson);

  const lessonQuery = useQuery({
    queryKey: ['study-lesson', lessonId],
    queryFn: () => fetchStudyLesson(lessonId),
    enabled: Boolean(lessonId) && isSupabaseConfigured,
    staleTime: 60_000,
  });

  const lesson = lessonQuery.data ?? null;
  const progress = lesson ? studyProgress[lesson.id] : undefined;
  const saved = lesson ? savedLessons.includes(lesson.id) : false;
  const subject = lesson ? getSubject(lesson.subjectId) : undefined;

  const resources = useMemo(() => lesson?.resources ?? [], [lesson]);

  const markComplete = () => {
    if (!lesson) return;
    upsertStudyProgress({
      lessonId: lesson.id,
      subjectId: lesson.subjectId,
      completed: true,
      progress: 100,
      updatedAt: new Date().toISOString(),
    });
    setNote('Lesson marked complete. Progress is saved on this device.');
  };

  const openVideo = () => {
    if (!lesson?.videoUrl) {
      setNote('No video lesson has been published for this lesson yet.');
      return;
    }
    router.push({
      pathname: '/player',
      params: {
        url: lesson.videoUrl,
        title: lesson.title,
        subtitle: subject?.name ?? '',
        contentId: lesson.id,
        titleId: lesson.subjectId,
        kind: 'lesson',
      },
    });
  };

  const download = async () => {
    if (!lesson?.videoUrl) {
      setNote('There is no authorised video file to download for this lesson.');
      return;
    }
    setDownloading(true);
    const result = await startMediaDownload({
      titleId: lesson.id,
      title: lesson.title,
      kind: 'lesson',
      url: lesson.videoUrl,
    });
    setDownloading(false);
    setNote(result.status === 'complete' ? 'Lesson saved to Downloads.' : result.error ?? 'Download did not complete.');
  };

  if (lessonQuery.isLoading) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('study.title')} eyebrow="Lesson" />
        <View style={styles.pad}>
          <Skeleton height={200} radiusValue={22} />
          <Skeleton height={20} width="60%" />
          <Skeleton height={16} width="85%" />
        </View>
      </Screen>
    );
  }

  if (!lesson) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('study.title')} eyebrow="Lesson" />
        <View style={styles.pad}>
          <EmptyState
            icon="book-outline"
            title={lessonQuery.isError ? 'Lesson could not be loaded' : 'Lesson not published'}
            body={
              lessonQuery.isError
                ? 'Check your connection and try again.'
                : isSupabaseConfigured
                  ? 'This lesson has not been published by an educator yet.'
                  : 'The lesson library connects when the catalogue backend is active.'
            }
            actionLabel={lessonQuery.isError ? t('common.retry') : 'Back to Study'}
            onAction={() => (lessonQuery.isError ? void lessonQuery.refetch() : router.replace('/(app)/(tabs)/study'))}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={lesson.title}
        eyebrow={subject?.name ?? t('study.title')}
        right={
          <IconButton
            icon={saved ? 'bookmark' : 'bookmark-outline'}
            label={saved ? t('study.lesson.saved') : t('study.lesson.save')}
            onPress={() => toggleSavedLesson(lesson.id)}
          />
        }
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="play-circle-outline" size={44} color="#75F044" />
          </View>
          <AppText variant="h2" color="#FFFFFF">
            {lesson.title}
          </AppText>
          <AppText variant="caption" color="rgba(255,255,255,0.72)">
            {[subject?.name, lesson.durationSeconds ? formatDuration(lesson.durationSeconds) : undefined].filter(Boolean).join(' · ')}
          </AppText>
          <ProgressBar progress={progress?.progress ?? 0} height={5} accent="#75F044" />
          <AppText variant="caption" color="rgba(255,255,255,0.65)">
            {progress?.completed ? t('study.lesson.completed') : `${progress?.progress ?? 0}% complete`}
          </AppText>
        </View>

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <View style={styles.actions}>
          <Button label={t('study.lesson.video')} icon="play" onPress={openVideo} style={{ flex: 1 }} />
          <Button
            label={progress?.completed ? t('study.lesson.completed') : t('study.lesson.complete')}
            icon={progress?.completed ? 'checkmark-circle' : 'checkmark'}
            variant="secondary"
            disabled={progress?.completed}
            onPress={markComplete}
          />
          <Button label="Download" icon="arrow-down-circle-outline" variant="ghost" loading={downloading} onPress={() => void download()} />
        </View>

        {lesson.description ? (
          <View>
            <SectionHeader eyebrow="Overview" title={t('study.lesson.notes')} />
            <SurfaceCard>
              <AppText variant="body" color={theme.colors.textSecondary}>
                {lesson.description}
              </AppText>
            </SurfaceCard>
          </View>
        ) : null}

        <View>
          <SectionHeader eyebrow="Materials" title={t('study.lesson.resources')} />
          {resources.length === 0 ? (
            <SurfaceCard>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {t('study.resource.unavailable')}
              </AppText>
            </SurfaceCard>
          ) : (
            <SurfaceCard padded={false} style={styles.resourceCard}>
              {resources.map((resource, index) => (
                <View key={resource.id}>
                  {index > 0 ? <View style={[styles.rowDivider, { backgroundColor: theme.colors.border }]} /> : null}
                  <View style={styles.resourceRow}>
                    <View style={[styles.resourceIcon, { backgroundColor: theme.colors.primarySoft }]}>
                      <Ionicons
                        name={resource.kind === 'pdf' ? 'document-text-outline' : resource.kind === 'link' ? 'link-outline' : 'create-outline'}
                        size={18}
                        color={theme.colors.primary}
                      />
                    </View>
                    <View style={styles.resourceCopy}>
                      <AppText variant="labelStrong" numberOfLines={1}>
                        {resource.title}
                      </AppText>
                      <AppText variant="caption" color={theme.colors.textMuted}>
                        {resource.kind.toUpperCase()}
                        {resource.url ? '' : ' · Link pending'}
                      </AppText>
                    </View>
                    <Badge label={resource.url ? 'OPEN' : 'SOON'} tone={resource.url ? 'lime' : 'gold'} />
                  </View>
                </View>
              ))}
            </SurfaceCard>
          )}
        </View>

        <HorizontalChips>
          <Chip label={`Subject: ${subject?.name ?? 'Study'}`} icon="school-outline" onPress={() => router.push({ pathname: '/(app)/study/[subjectId]', params: { subjectId: lesson.subjectId } })} />
          <Chip label={saved ? t('study.lesson.saved') : t('study.lesson.save')} icon={saved ? 'bookmark' : 'bookmark-outline'} selected={saved} onPress={() => toggleSavedLesson(lesson.id)} />
        </HorizontalChips>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  pad: { padding: spacing.lg, gap: spacing.md },
  hero: {
    backgroundColor: '#063B20',
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  heroIcon: { marginBottom: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', alignItems: 'center' },
  resourceCard: { paddingHorizontal: spacing.md },
  rowDivider: { height: StyleSheet.hairlineWidth, marginLeft: 58 },
  resourceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  resourceIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  resourceCopy: { flex: 1, gap: 1 },
});
