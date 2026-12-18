import type { ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useHaptics } from '@/hooks/use-haptics';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { brand } from '@/theme/tokens';
import { AppText } from '@/components/ui/app-text';

/** Minimal structural typing for the Expo Router tab bar (avoids a direct @react-navigation dependency). */
type TabRoute = { key: string; name: string; params?: object };
type BottomTabBarProps = {
  state: { index: number; routes: TabRoute[] };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation?: {
    emit: (event: { type: string; target: string; canPreventDefault?: boolean }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
  navigateToTab?: (routeKey: string) => void;
};

const TAB_HREFS: Record<string, string> = {
  index: '/(app)/(tabs)',
  discover: '/(app)/(tabs)/discover',
  shorts: '/(app)/(tabs)/shorts',
  study: '/(app)/(tabs)/study',
  profile: '/(app)/(tabs)/profile',
};

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_META: Record<string, { label: string; icon: IconName; activeIcon: IconName }> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  discover: { label: 'Discover', icon: 'compass-outline', activeIcon: 'compass' },
  shorts: { label: 'Shorts', icon: 'play-circle-outline', activeIcon: 'play-circle' },
  study: { label: 'Study', icon: 'school-outline', activeIcon: 'school' },
  profile: { label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
};

const STUDY_TAB_META: Record<string, { label: string; icon: IconName; activeIcon: IconName }> = {
  index: { label: 'Study Home', icon: 'school-outline', activeIcon: 'school' },
  discover: { label: 'Subjects', icon: 'library-outline', activeIcon: 'library' },
  shorts: { label: 'Lessons', icon: 'play-circle-outline', activeIcon: 'play-circle' },
  study: { label: 'Pathways', icon: 'compass-outline', activeIcon: 'compass' },
  profile: { label: 'Student', icon: 'person-outline', activeIcon: 'person' },
};

export function ZimflixTabBar({ state, descriptors, navigation, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const haptics = useHaptics();
  const expoRouter = useRouter();
  const experienceMode = useAppStore((s) => s.experienceMode);
  const metas = experienceMode === 'study' ? STUDY_TAB_META : TAB_META;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}
    >
      <View
        style={[
          styles.dock,
          {
            borderColor: theme.colors.tabBarBorder,
            backgroundColor: theme.colors.tabBar,
            ...theme.shadows.floating,
          },
        ]}
      >
        <BlurView
          intensity={Platform.OS === 'ios' ? 34 : 18}
          tint={theme.scheme === 'dark' ? 'dark' : 'light'}
          experimentalBlurMethod="dimezisBlurView"
          style={StyleSheet.absoluteFill}
        />
        {state.routes.map((route, index) => {
          const meta = metas[route.name] ?? {
            label: descriptors[route.key]?.options.title ?? route.name,
            icon: 'ellipse-outline' as IconName,
            activeIcon: 'ellipse' as IconName,
          };
          const focused = state.index === index;
          const onPress = () => {
            haptics.selection();
            if (navigation) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
              return;
            }
            if (focused) return;
            if (navigateToTab) {
              navigateToTab(route.key);
              return;
            }
            const href = TAB_HREFS[route.name];
            if (href) expoRouter.navigate(href as never);
          };
          const onLongPress = () => {
            navigation?.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tab}
            >
              <View
                style={[
                  styles.iconPill,
                  focused && {
                    backgroundColor:
                      theme.scheme === 'dark' ? 'rgba(117,240,68,0.14)' : 'rgba(7,132,62,0.10)',
                  },
                ]}
              >
                <Ionicons
                  name={focused ? meta.activeIcon : meta.icon}
                  size={21}
                  color={focused ? theme.colors.primary : theme.colors.textMuted}
                />
                {focused ? (
                  <View
                    style={[
                      styles.activeDot,
                      {
                        backgroundColor:
                          theme.scheme === 'dark' ? brand.lime : theme.colors.primary,
                      },
                    ]}
                  />
                ) : null}
              </View>
              <AppText
                variant="monoSmall"
                color={focused ? theme.colors.primary : theme.colors.textMuted}
                style={styles.label}
                numberOfLines={1}
              >
                {meta.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  dock: {
    flexDirection: 'row',
    borderRadius: 26,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingVertical: 8,
    minHeight: 66,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 2,
  },
  iconPill: {
    width: 42,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    flexDirection: 'row',
  },
  activeDot: {
    position: 'absolute',
    bottom: 2,
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  label: {
    fontSize: 9,
    letterSpacing: 0.5,
  },
});
