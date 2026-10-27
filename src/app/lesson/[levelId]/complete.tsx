import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Mascot } from '@/components/ui/Mascot';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { cardShadow, colors } from '@/constants/theme';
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
        {/* Maskot + tempelan kode */}
        <View className="h-[250px] w-[300px] items-center justify-center">
          <View className="absolute bottom-0 h-8 w-56 rounded-full bg-sky-tint" />
          <Mascot size={190} />
          <View className="absolute left-2 top-8 rounded-2xl bg-white px-3 py-1.5" style={[cardShadow, { transform: [{ rotate: '-10deg' }] }]}>
            <Text className="font-mono-bold text-[13px] text-primary">if (lulus)</Text>
          </View>
          <View className="absolute right-2 top-0 rounded-2xl bg-sun px-3 py-1.5" style={[cardShadow, { transform: [{ rotate: '10deg' }] }]}>
            <Text className="font-mono-bold text-[13px] text-ink">printf()</Text>
          </View>
          <Ionicons name="sparkles" size={28} color={colors.sunDark} style={{ position: 'absolute', right: 40, bottom: 70 }} />
          <Ionicons name="star" size={18} color={colors.skyLight} style={{ position: 'absolute', left: 50, bottom: 40 }} />
        </View>

        <Text className="mt-5 font-body-xb text-[28px] text-ink">Pelajaran selesai!</Text>
        <Text className="mb-3 mt-1 font-body-md text-base text-ink-soft">Kamu selangkah lebih dekat ke targetmu!</Text>
        {nextLevel ? <Chip label={`Level baru terbuka: ${nextLevel.title}`} icon="lock-open" tone="mint" className="self-center" /> : null}
      </View>

      <View className="mb-5 flex-row overflow-hidden rounded-3xl border-2 border-surface-high bg-white">
        <Stat icon="flash" color={colors.sunNum} value={String(session?.xpGained ?? 0)} label="XP didapat" />
        <View className="w-0.5 bg-surface-high" />
        <Stat icon="heart" color={colors.danger} value={String(hearts)} label="Hati tersisa" />
        <View className="w-0.5 bg-surface-high" />
        <Stat icon="locate" color={colors.primary} value={`${acc}%`} label="Akurasi" />
      </View>
      <ProgressBar value={dailyXp / DAILY_XP_TARGET} gradient />
      <View className="mb-1 mt-2 flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="flag-outline" size={16} color={colors.inkSoft} />
          <Text className="font-body-md text-sm text-ink-soft">Target harian</Text>
        </View>
        <Text className="font-body-sb text-sm text-ink">
          {Math.min(dailyXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
        </Text>
      </View>
    </Screen>
  );
}

function Stat({ icon, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string; label: string }) {
  return (
    <View className="flex-1 items-center py-4">
      <View className="flex-row items-center gap-1">
        <Ionicons name={icon} size={22} color={color} />
        <Text className="font-mono-bold text-2xl" style={{ color }}>
          {value}
        </Text>
      </View>
      <Text className="mt-0.5 font-body-md text-[13px] text-ink-soft">{label}</Text>
    </View>
  );
}
