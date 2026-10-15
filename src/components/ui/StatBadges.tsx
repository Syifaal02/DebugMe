import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';

function Pill({ icon, color, value }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-white/90 px-2.5 py-1">
      <Ionicons name={icon} size={13} color={color} />
      <Text className="font-mono-bold text-xs text-night">{value}</Text>
    </View>
  );
}

/** Header Home: streak hari, heart, XP. */
export function StatBadges() {
  const hearts = useHeartStore((s) => s.hearts);
  const { currentStreak, totalXp } = useProgressStore();
  return (
    <View className="flex-row gap-1.5">
      <Pill icon="flame" color={colors.amber} value={String(currentStreak)} />
      <Pill icon="heart" color={colors.heart} value={String(hearts)} />
      <Pill icon="star" color={colors.amber} value={String(totalXp)} />
    </View>
  );
}
