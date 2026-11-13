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
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { progressService } from '@/services/progressService';
import { useAuthStore } from '@/stores/authStore';
import { useHeartStore } from '@/stores/heartStore';

/**
 * Root navigator (Stack). Struktur rute = user flow di proposal:
 *   index (Splash) → (auth) login/registrasi → (tabs) Home/Materi/Progress
 *   → level/[id] (pop-up detail) → lesson/[id]/learn → challenge → complete → streak
 * Semua isi app ada di dalam Stack.Protected: hanya bisa dibuka setelah daftar & login.
 */
export default function RootLayout() {
  const init = useAuthStore((s) => s.init);
  const user = useAuthStore((s) => s.user);
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const refreshHearts = useHeartStore((s) => s.refresh);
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
    if (user) progressService.pull(user.id).catch(console.warn);
  }, [user]);

    // DEBUG: sementara jangan tahan tampilan saat font belum selesai dimuat

    //if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" />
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
