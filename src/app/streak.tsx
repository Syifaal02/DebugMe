import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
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
  // hari target tantangan (bintang emas), selama belum tercapai
  const goalDay = day < STREAK_CHALLENGE_DAYS ? (today + STREAK_CHALLENGE_DAYS - day) % 7 : -1;

  return (
    <Screen footer={<Button title="LANJUTKAN" iconRight="arrow-forward" onPress={() => router.dismissTo('/(tabs)')} />}>
      <View className="flex-1 items-center justify-center">
        <View className="h-[250px] w-[220px] items-center justify-center">
          <Ionicons name="flame" size={240} color={colors.flame} style={{ position: 'absolute', top: -10 }} />
          <Ionicons name="flame" size={130} color={colors.flameLight} style={{ position: 'absolute', bottom: 30 }} />
          <View className="absolute bottom-2 h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-ink">
            <Text className="font-body-xb text-4xl text-white">{streak}</Text>
          </View>
        </View>
        <Text className="mt-5 font-body-xb text-[28px] text-ink">Tantangan diterima!</Text>
        <Text className="mt-1 px-6 text-center font-body-md text-base text-ink-soft">Bangun kebiasaan belajar dengan menjaga runtutanmu.</Text>
      </View>

      <View className="mb-3 rounded-3xl border-2 border-surface-high bg-white px-3 py-4">
        <View className="flex-row justify-between">
          {DAYS.map((d, i) => {
            const on = active.has(i);
            const goal = i === goalDay;
            return (
              <View key={i} className="items-center gap-2">
                <View
                  className={`h-10 w-10 items-center justify-center rounded-full ${
                    on ? 'bg-primary' : goal ? 'border-2 border-sun-dark bg-sun-pale' : 'bg-surface-high'
                  }`}
                >
                  {on ? <Ionicons name="checkmark" size={20} color="#FFFFFF" /> : null}
                  {goal ? <Ionicons name="star-outline" size={16} color={colors.sunInk} /> : null}
                </View>
                <Text className={`text-[13px] ${on ? 'font-body-bold text-primary' : 'font-body-md text-ink-muted'}`}>{d}</Text>
              </View>
            );
          })}
        </View>
      </View>
      <View className="mb-2 flex-row items-center gap-4 rounded-3xl border-2 border-surface-high bg-white p-4">
        <View className="h-12 w-12 items-center justify-center">
          <Ionicons name="flame" size={44} color={colors.flame} />
          <View className="absolute -bottom-1 -right-2 h-7 w-7 items-center justify-center rounded-full border-2 border-sun-dark bg-sun">
            <Ionicons name="star" size={12} color={colors.ink} />
          </View>
        </View>
        <View className="flex-1">
          <View className="flex-row justify-between">
            <Text className="font-body-bold text-lg text-ink">Tantangan {STREAK_CHALLENGE_DAYS} Hari</Text>
            <Text className="font-body-bold text-sm text-sun-deep">+ {STREAK_CHALLENGE_XP} XP</Text>
          </View>
          <Text className="font-body-bold text-xs text-ink-soft">
            HARI {day} DARI {STREAK_CHALLENGE_DAYS}
          </Text>
          <ProgressBar value={day / STREAK_CHALLENGE_DAYS} className="mt-2" color="bg-primary" />
        </View>
      </View>
    </Screen>
  );
}
