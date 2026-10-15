import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { Title } from '@/components/ui/Title';
import { STREAK_CHALLENGE_DAYS, STREAK_CHALLENGE_XP } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useProgressStore } from '@/stores/progressStore';

const DAYS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']; // Minggu..Sabtu

/** Layar streak "Tantangan diterima!" — muncul setelah aktivitas pertama hari ini. (fitur pendukung) */
export default function Streak() {
  const streak = useProgressStore((s) => s.currentStreak);
  const today = new Date().getDay();
  // hari yang termasuk streak minggu ini (mundur dari hari ini)
  const active = new Set(Array.from({ length: Math.min(streak, 7) }, (_, i) => (today - i + 7) % 7));
  const day = Math.min(streak, STREAK_CHALLENGE_DAYS);

  return (
    <Screen footer={<Button title="LANJUTKAN" iconRight="arrow-forward" onPress={() => router.dismissTo('/(tabs)')} />}>
      <View className="flex-1 items-center justify-center">
        <View className="items-center">
          <Ionicons name="flame" size={180} color={colors.sun} />
          <View className="absolute bottom-6 h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-night">
            <Text className="font-display text-2xl text-white">{streak}</Text>
          </View>
        </View>
        <Title className="mt-4">Tantangan diterima!</Title>
        <Text className="mt-1 text-center font-body text-sm text-night">Bangun kebiasaan belajar dengan menjaga runtutanmu.</Text>
      </View>

      <Card className="mb-3">
        <View className="flex-row justify-between">
          {DAYS.map((d, i) => (
            <View key={i} className="items-center gap-1">
              <View className={`h-9 w-9 items-center justify-center rounded-full ${active.has(i) ? 'bg-sun' : 'bg-lavender'}`}>
                {active.has(i) ? <Ionicons name="checkmark" size={16} color={colors.night} /> : null}
              </View>
              <Text className={`font-mono text-[11px] ${i === today ? 'text-night' : 'text-night/50'}`}>{d}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card className="mb-2 flex-row items-center gap-3">
        <Ionicons name="flame" size={28} color={colors.amber} />
        <View className="flex-1">
          <View className="flex-row justify-between">
            <Text className="font-heading text-base text-night">Tantangan {STREAK_CHALLENGE_DAYS} Hari</Text>
            <Text className="font-mono-bold text-xs text-night">+ {STREAK_CHALLENGE_XP} XP</Text>
          </View>
          <Text className="font-mono text-[11px] text-night/70">
            HARI {day} DARI {STREAK_CHALLENGE_DAYS}
          </Text>
          <ProgressBar value={day / STREAK_CHALLENGE_DAYS} className="mt-2" />
        </View>
      </Card>
    </Screen>
  );
}
