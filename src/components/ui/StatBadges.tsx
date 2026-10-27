import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';

function Pill({ icon, color, value }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-white px-2.5 py-1.5">
      <Ionicons name={icon} size={15} color={color} />
      <Text className="font-body-bold text-sm text-ink">{value}</Text>
    </View>
  );
}

/** Header Home: streak hari, heart, XP. */
export function StatBadges() {
  const hearts = useHeartStore((s) => s.hearts);
  const { currentStreak, totalXp } = useProgressStore();
  return (
    <View className="flex-row gap-1.5">
      <Pill icon="flame" color={currentStreak > 0 ? colors.flame : colors.inkFaint} value={`${currentStreak} Hari`} />
      <Pill icon="heart" color={colors.danger} value={String(hearts)} />
      <Pill icon="star" color={colors.sunInk} value={String(totalXp)} />
    </View>
  );
}
