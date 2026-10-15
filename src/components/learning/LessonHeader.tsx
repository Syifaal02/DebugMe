import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors } from '@/constants/theme';
import { useHeartStore } from '@/stores/heartStore';

/** Header layar belajar/soal: tombol tutup (X), progress bar, jumlah heart. */
export function LessonHeader({ progress }: { progress: number }) {
  const hearts = useHeartStore((s) => s.hearts);
  return (
    <View className="flex-row items-center gap-3 py-3">
      <Pressable
        onPress={() => router.dismissTo('/(tabs)')}
        hitSlop={10}
        className="h-8 w-8 items-center justify-center rounded-full bg-white/70"
      >
        <Ionicons name="close" size={20} color={colors.night} />
      </Pressable>
      <ProgressBar value={progress} className="h-2.5 flex-1" />
      <View className="flex-row items-center gap-1 rounded-full bg-white/90 px-2.5 py-1">
        <Ionicons name="heart" size={14} color={colors.heart} />
        <Text className="font-mono-bold text-xs text-night">{hearts}</Text>
      </View>
    </View>
  );
}
