import {
  DarkTheme,
  DefaultTheme,
  SplashScreen,
  Stack,
  ThemeProvider,
  useSegments,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { initAnalytics, trackScreen } from '@/lib/analytics';
import { initMonitoring, withMonitoring } from '@/lib/monitoring';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();
initMonitoring();
initAnalytics();

export default withMonitoring(RootLayout);

function RootLayout() {
  return (
    <SessionProvider>
      <RootNavigator />
    </SessionProvider>
  );
}

function RootNavigator() {
  const dark = useColorScheme() === 'dark';
  const colors = useTheme();
  const { session, isLoading } = useSession();
  const route = useSegments().join('/');

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading) trackScreen(route);
  }, [isLoading, route]);

  if (isLoading) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.line,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
