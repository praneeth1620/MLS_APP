/**
 * Root Index Screen - Entry point that routes based on auth state
 */

import { Loader } from '@/components/ui/Loader';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

export default function Index() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const firstSegment = segments[0];
    const inAuthGroup = firstSegment === 'auth';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/auth/login' as any);
    } else if (user && inAuthGroup) {
      // Redirect to home if authenticated and trying to access auth screens
      router.replace('/tabs/home' as any);
    } else if (user && !firstSegment) {
      // Redirect to home if authenticated and no specific route
      router.replace('/tabs/home' as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, segments]);

  return <Loader fullScreen message="Loading..." />;
}

