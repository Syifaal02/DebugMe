import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { Screen } from '@/components/ui/Screen';
import { colors } from '@/constants/theme';
import { useHeartTimer } from '@/hooks/useHeartTimer';
import { formatCountdown } from '@/lib/date';

/** Layar hati habis: tunggu pemulihan 5 menit. (PIC: Front End 1, desain belum ada di wireframe) */
export default function HeartsEmpty() {
  const { hearts, remaining } = useHeartTimer();
  const refilled = hearts > 0;

  useEffect(() => {
    // TODO(Backend 2): jadwalkan notifikasi lokal "heart sudah pulih" dengan expo-notifications.
  }, []);

  return (
    <Screen
      footer={
        <Button
          title={refilled ? 'COBA LAGI' : 'KEMBALI KE HOME'}
          iconRight="arrow-forward"
          onPress={() => (refilled ? router.back() : router.dismissTo('/(tabs)'))}
        />
      }
    >
      <View className="flex-1 items-center justify-center">
        <View className="items-center">
          <View className="absolute bottom-0 h-8 w-48 rounded-full bg-sky-tint" />
          <Mascot size={200} />
        </View>
        <View className="mt-6 flex-row items-center gap-2 rounded-full bg-danger-soft px-4 py-2">
          <Ionicons name={refilled ? 'heart' : 'heart-dislike'} size={22} color={colors.danger} />
          <Text className="font-body-bold text-lg text-danger">{refilled ? 'Heart sudah pulih!' : 'Heart habis'}</Text>
        </View>
        <Text className="mt-3 px-4 text-center font-body-md text-base text-ink-soft">
          {refilled ? 'Ayo lanjutkan challenge-mu.' : 'Istirahat sebentar, baca ulang materinya. Heart akan pulih dalam:'}
        </Text>
        {!refilled ? (
          <View className="mt-5 rounded-3xl border-2 border-surface-high bg-white px-8 py-4">
            <Text className="font-mono-bold text-5xl text-danger">{formatCountdown(remaining)}</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
