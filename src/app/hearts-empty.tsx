import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { Screen } from '@/components/ui/Screen';
import { Title } from '@/components/ui/Title';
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
        <Mascot size={180} />
        <View className="mt-6 flex-row items-center gap-2">
          <Ionicons name={refilled ? 'heart' : 'heart-dislike'} size={28} color="#E5484D" />
          <Title>{refilled ? 'Heart sudah pulih!' : 'Heart habis'}</Title>
        </View>
        <Text className="mt-2 text-center font-body text-sm text-night">
          {refilled
            ? 'Ayo lanjutkan challenge-mu.'
            : 'Istirahat sebentar, baca ulang materinya. Heart akan pulih dalam:'}
        </Text>
        {!refilled ? (
          <View className="mt-4 rounded-2xl border border-white/70 bg-white/60 px-6 py-3">
            <Text className="font-mono-bold text-5xl text-heart">{formatCountdown(remaining)}</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
