import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors } from '@/constants/theme';
import { useLevel } from '@/hooks/useModule';
import { useProgressStore } from '@/stores/progressStore';

/** Pop-up Detail Level: materi, konsep kunci, progress, bonus XP → "Mulai Belajar". (PIC: Front End 1) */
export default function LevelDetail() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { level } = useLevel(Number(levelId));
  const progress = useProgressStore((s) => s.levels[Number(levelId)]);
  const startSession = useProgressStore((s) => s.startSession);

  if (!level) return <View className="flex-1 bg-night/40" />;
  const solved = progress?.solvedChallengeIds.length ?? 0;
  const total = level.challenges.length;

  const start = () => {
    startSession(level.id);
    router.back();
    router.push(`/lesson/${level.id}/learn`);
  };

  return (
    <View className="flex-1 justify-center bg-night/40 px-5">
      <Pressable className="absolute inset-0" onPress={() => router.back()} />
      <View className="rounded-3xl border-2 border-white bg-sky-pale p-5">
        <View className="flex-row items-center justify-between">
          <Chip label="Belajar" icon="school" />
          <Pressable onPress={() => router.back()} className="h-8 w-8 items-center justify-center rounded-full bg-white">
            <Ionicons name="close" size={16} color={colors.night} />
          </Pressable>
        </View>
        <Text className="mt-3 font-display text-3xl text-night">
          {level.order}. {level.title}
        </Text>
        {level.description ? <Text className="mt-1 font-body text-sm text-night/70">{level.description}</Text> : null}

        <View className="mt-4 rounded-xl border border-white bg-white/70 p-3">
          <View className="flex-row justify-between">
            <Text className="font-heading text-[11px] uppercase tracking-wider text-night">Kemajuan Pelajaran</Text>
            <Text className="font-mono-bold text-[11px] text-night">
              {solved}/{total} Soal
            </Text>
          </View>
          <ProgressBar value={total ? solved / total : 0} className="mt-2" />
        </View>

        {level.keyConcepts.length ? (
          <>
            <Text className="mb-2 mt-4 font-heading text-[11px] uppercase tracking-wider text-night">Konsep Kunci</Text>
            <View className="gap-1.5">
              {level.keyConcepts.map((k) => (
                <Chip key={k} label={k} tone="muted" icon="code-slash" />
              ))}
            </View>
          </>
        ) : null}

        <View className="mt-4 flex-row items-center gap-3 rounded-xl bg-sun p-3">
          <Ionicons name="star" size={18} color={colors.night} />
          <View>
            <Text className="font-heading text-sm text-night">+{level.xpBonus} XP Bonus</Text>
            <Text className="font-mono text-[11px] text-night/70">
              {level.materials.length} materi · {total} soal
            </Text>
          </View>
        </View>

        <Button title="Mulai Belajar" iconRight="arrow-forward" onPress={start} className="mt-4" />
        <Button title="Lihat Silabus Lengkap" variant="secondary" className="mt-2" onPress={() => router.replace(`/review/${level.id}`)} />
      </View>
    </View>
  );
}
