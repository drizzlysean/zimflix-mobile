import { createContext, useContext, useEffect, useMemo } from 'react';
import { Platform, useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';

import { useAppStore } from '@/store/app-store';
import { darkTheme, lightTheme, type AppTheme, type ColorScheme, type ThemeMode } from './tokens';

type ThemeContextValue = {
  theme: AppTheme;
  scheme: ColorScheme;
  mode: ThemeMode;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  scheme: 'dark',
  mode: 'system',
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = useAppStore((state) => state.themeMode);
  const scheme: ColorScheme = mode === 'system' ? (systemScheme ?? 'dark') : mode;
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  useEffect(() => {
    if (Platform.OS !== 'web') {
      void SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => undefined);
    }
  }, [theme.colors.background]);

  const value = useMemo<ThemeContextValue>(() => ({ theme, scheme, mode }), [theme, scheme, mode]);

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext).theme;
}

export function useThemeState() {
  return useContext(ThemeContext);
}
