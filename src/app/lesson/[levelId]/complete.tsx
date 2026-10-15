import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Mascot } from '@/components/ui/Mascot';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { Title } from '@/components/ui/Title';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useModule } from '@/hooks/useModule';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';

/** Pelajaran Selesai: XP didapat, hati tersisa, akurasi, target harian, level baru terbuka. */
export default function Complete() {
  const { levelId, streak } = useLocalSearchParams<{ levelId: string; streak?: string }>();
  const { module } = useModule();
  const hearts = useHeartStore((s) => s.hearts);
  const { session, dailyXp } = useProgressStore();

  const idx = module?.levels.findIndex((l) => l.id === Number(levelId)) ?? -1;
  const nextLevel = idx >= 0 ? module?.levels[idx + 1] : undefined;
  const answered = (session?.correct ?? 0) + (session?.wrong ?? 0);
  const acc = answered ? Math.round(((session?.correct ?? 0) / answered) * 100) : 100;

  const next = () => {
    if (streak === '1') router.replace('/streak');
    else router.dismissTo('/(tabs)');
  };

  return (
    <Screen footer={<Button title="LANJUTKAN" iconRight="arrow-forward" onPress={next} />}>
      <View className="flex-1 items-center justify-center">
        <Mascot size={200} />
        <Title className="mt-6">Pelajaran selesai!</Title>
        <Text className="mb-3 mt-1 font-body text-sm text-night">Kamu selangkah lebih dekat ke targetmu!</Text>
        {nextLevel ? <Chip label={`Level baru terbuka: ${nextLevel.title}`} icon="lock-open" tone="success" /> : null}
      </View>

      <Card className="mb-4 flex-row px-0 py-3">
        <Stat icon="flash" color={colors.amber} value={String(session?.xpGained ?? 0)} label="XP didapat" />
        <Stat icon="heart" color={colors.heart} value={String(hearts)} label="Hati tersisa" />
        <Stat icon="locate" color={colors.skyInk} value={`${acc}%`} label="Akurasi" />
      </Card>
      <View className="mb-2 flex-row justify-between">
        <Text className="font-body text-xs text-night">🏁 Target harian</Text>
        <Text className="font-mono-bold text-xs text-night">
          {Math.min(dailyXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
        </Text>
      </View>
      <ProgressBar value={dailyXp / DAILY_XP_TARGET} className="mb-2" />
    </Screen>
  );
}

function Stat({ icon, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string; label: string }) {
  return (
    <View className="flex-1 items-center">
      <View className="flex-row items-center gap-1">
        <Ionicons name={icon} size={16} color={color} />
        <Text className="font-mono-bold text-lg text-night">{value}</Text>
      </View>
      <Text className="font-body text-[11px] text-night/70">{label}</Text>
    </View>
  );
}
