import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cardShadow, colors } from '@/constants/theme';
import { useHeartStore } from '@/stores/heartStore';

/** Header layar belajar/soal: tombol tutup (X), progress bar, jumlah heart. */
export function LessonHeader({ progress }: { progress: number }) {
  const hearts = useHeartStore((s) => s.hearts);
  return (
    <View className="flex-row items-center gap-4 border-b border-surface-low bg-surface px-5 py-3">
      <Pressable onPress={() => router.dismissTo('/(tabs)')} hitSlop={10}>
        <Ionicons name="close" size={28} color={colors.inkSoft} />
      </Pressable>
      <ProgressBar value={progress} className="h-3 flex-1" />
      <View className="flex-row items-center gap-1 rounded-full bg-white px-3 py-1.5" style={cardShadow}>
        <Ionicons name="heart" size={18} color={colors.danger} />
        <Text className="font-body-bold text-sm text-ink">{hearts}</Text>
      </View>
    </View>
  );
}
