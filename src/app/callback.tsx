import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/authStore';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    let active = true;

    const handleCallback = async () => {
      try {
        const url = await Linking.getInitialURL();
        if (url) {
          await authService.handleAuthCallback(url);
        }
        await init();
        if (!active) return;

        const isRecovery = params?.type === 'recovery' || url?.includes('type=recovery');
        if (isRecovery) {
          router.replace('/reset-password');
        } else {
          router.replace('/(tabs)');
        }
      } catch {
        if (active) router.replace('/(auth)/login');
      }
    };

    handleCallback();
    return () => {
      active = false;
    };
  }, [init, params, router]);

  return (
    <View className="items-center justify-center flex-1 bg-surface">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text className="mt-3 text-sm font-sans-medium text-ink-muted">Memverifikasi tautan...</Text>
    </View>
  );
}