import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { ListRow } from '@/components/ui/controls';
import { PageHeader, Screen, ScreenScroll, SurfaceCard } from '@/components/ui/screen';
import { formatDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function WatchlistScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('watchlist.title')} eyebrow="Saved on this device" />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        {watchlist.length === 0 ? (
          <EmptyState
            icon="bookmark-outline"
            title={t('watchlist.empty.title')}
            body={t('watchlist.empty.body')}
            actionLabel="Discover Play"
            onAction={() => router.push('/(app)/play')}
            secondaryLabel="Open Study"
            onSecondary={() => router.push('/(app)/(tabs)/study')}
          />
        ) : (
          <>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {watchlist.length} saved item{watchlist.length === 1 ? '' : 's'} · {formatDate(new Date().toISOString())}
            </AppText>
            <SurfaceCard padded={false} style={styles.card}>
              {watchlist.map((item, index) => (
                <View key={item.titleId}>
                  {index > 0 ? <View style={[styles.divider, { backgroundColor: theme.colors.border }]} /> : null}
                  <ListRow
                    icon={item.kind === 'lesson' ? 'school-outline' : item.kind === 'music_video' ? 'musical-notes-outline' : 'play-circle-outline'}
                    title={item.title}
                    body={[item.meta, `Saved ${formatDate(item.addedAt)}`].filter(Boolean).join(' · ')}
                    onPress={() =>
                      item.kind === 'lesson'
                        ? router.push({ pathname: '/(app)/study/lesson/[lessonId]', params: { lessonId: item.titleId } })
                        : router.push({ pathname: '/(app)/play/[id]', params: { id: item.titleId } })
                    }
                    right={
                      <IconButton
                        icon="close"
                        label={`Remove ${item.title} from watchlist`}
                        variant="ghost"
                        size={36}
                        onPress={() => toggleWatchlist(item)}
                      />
                    }
                  />
                </View>
              ))}
            </SurfaceCard>
            <Button
              label="Browse more in Play"
              variant="secondary"
              iconRight="arrow-forward"
              onPress={() => router.push('/(app)/play')}
            />
          </>
        )}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingTop: spacing.xs },
  card: { paddingHorizontal: spacing.lg, borderRadius: radius.lg },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
});
