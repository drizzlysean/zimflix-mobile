import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { EmptyState } from '@/components/ui/feedback';
import { Screen } from '@/components/ui/screen';
import { spacing } from '@/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.wrap}>
        <EmptyState
          showMark
          title="This screen has wandered off"
          body="The link may be outdated, or the content may not have been published yet."
          actionLabel="Go to Home"
          onAction={() => router.replace('/(app)/(tabs)')}
          secondaryLabel="Open Discover"
          onSecondary={() => router.push('/(app)/(tabs)/discover')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: spacing.lg, justifyContent: 'center' },
});
