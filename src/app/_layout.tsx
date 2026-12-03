import '../global.css';
import { JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { LilitaOne_400Regular } from '@expo-google-fonts/lilita-one';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import * as Linking from 'expo-linking';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { useLobbyBgm } from '@/hooks/useLobbyBgm';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/authService';
import { progressService } from '@/services/progressService';
import { useAuthStore } from '@/stores/authStore';
import { useHeartStore } from '@/stores/heartStore';

export default function RootLayout() {
  const init = useAuthStore((s) => s.init);
  const user = useAuthStore((s) => s.user);
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const refreshHearts = useHeartStore((s) => s.refresh);
  const router = useRouter();
  const segments = useSegments();

  const topRoute = segments[0];
  const isInLobby =
    signedIn &&
    (topRoute === '(tabs)' || topRoute === 'level' || topRoute === 'profile' || topRoute === 'streak');
  useLobbyBgm(isInLobby);

  const [fontsLoaded, fontError] = useFonts({
    LilitaOne_400Regular,
    SpaceGrotesk_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  useEffect(() => {
    init();
    refreshHearts();
  }, [init, refreshHearts]);

  useEffect(() => {
    const processAuthUrl = async (url: string | null) => {
      if (!url) return;
      try {
        await authService.handleAuthCallback(url);
        await init();
        if (url.includes('type=recovery')) {
          router.replace('/reset-password');
        }
      } catch (err) {
        console.warn('Auth callback error:', err);
      }
    };

    Linking.getInitialURL().then(processAuthUrl);
    const sub = Linking.addEventListener('url', ({ url }) => processAuthUrl(url));
    return () => sub.remove();
  }, [init, router]);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        router.replace('/reset-password');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (user) progressService.pull(user.id).catch(console.warn);
  }, [user]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="reset-password" options={{ gestureEnabled: false }} />
            <Stack.Screen
              name="level/[levelId]"
              options={{ presentation: 'transparentModal', animation: 'fade' }}
            />
            <Stack.Screen name="lesson/[levelId]" options={{ gestureEnabled: false }} />
            <Stack.Screen name="hearts-empty" options={{ presentation: 'modal' }} />
            <Stack.Screen name="streak" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="review/[levelId]" />
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}