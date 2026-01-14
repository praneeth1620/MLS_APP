/**
 * Root Layout
 */

import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { UserProvider } from '@/context/UserContext';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { colors, theme } = useTheme();
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/auth/login');
    } else if (user) {
      // If user is authenticated...
      const firstSegment = segments[0];
      const isAtRoot = !firstSegment;
      const isAtTabsOnly = firstSegment === 'tabs' && !segments[1];

      if (inAuthGroup || isAtRoot || isAtTabsOnly) {
        // Redirect to home if on auth screens or at the very beginning of the app/tabs
        router.replace('/tabs/home' as any);
      }
    }
  }, [user, loading, segments]);

  useEffect(() => {
    // Hide splash screen after a short delay
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="tabs" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ presentation: 'modal' }} />

        <Stack.Screen name="chat/[chatId]" />
        <Stack.Screen name="chat/create-group" />
        <Stack.Screen name="calls/voice" />
        <Stack.Screen name="calls/video" />
        <Stack.Screen name="profile/index" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <RootLayoutNav />
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
