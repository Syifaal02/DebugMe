import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { RichText } from '@/components/ui/RichText';
import { colors } from '@/constants/theme';
import { useLevel } from '@/hooks/useModule';
import { useProgressStore } from '@/stores/progressStore';

// Ikon chip konsep kunci bergiliran (seperti di prototype).
const CONCEPT_ICONS = ['terminal-outline', 'bulb-outline', 'radio-button-on-outline', 'git-branch-outline', 'code-slash-outline'] as const;

/** Pop-up Detail Level: materi, konsep kunci, progress, bonus XP → "Mulai Belajar". (PIC: Front End 1) */
export default function LevelDetail() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { level } = useLevel(Number(levelId));
  const progress = useProgressStore((s) => s.levels[Number(levelId)]);
  const startSession = useProgressStore((s) => s.startSession);

  if (!level) return <View className="flex-1 bg-ink/50" />;
  const solved = progress?.solvedChallengeIds.length ?? 0;
  const total = level.challenges.length;

  const start = () => {
    startSession(level.id);
    router.back();
    router.push(`/lesson/${level.id}/learn`);
  };

  return (
    <View className="flex-1 justify-center bg-ink/50 px-5">
      <Pressable className="absolute inset-0" onPress={() => router.back()} />
      <View className="rounded-[36px] bg-white p-6">
        <View className="flex-row items-center justify-between">
          <Chip label="Belajar" icon="school" tone="pale" />
          <Pressable onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-surface-high">
            <Ionicons name="close" size={20} color={colors.inkSoft} />
          </Pressable>
        </View>
        <Text className="mt-3 font-body-xb text-[26px] leading-8 text-ink">
          {level.order}. {level.title}
        </Text>
        {level.description ? <RichText className="mt-1 text-[15px] leading-6">{level.description}</RichText> : null}

        <View className="mt-4 rounded-3xl bg-surface-low p-4">
          <View className="flex-row justify-between">
            <Text className="font-body-bold text-[13px] uppercase text-ink-soft">Kemajuan Pelajaran</Text>
            <Text className="font-body-bold text-[13px] text-primary">
              {solved}/{total} Soal
            </Text>
          </View>
          <ProgressBar value={total ? solved / total : 0} className="mt-2.5" />
        </View>

        {level.keyConcepts.length ? (
          <>
            <Text className="mb-2 mt-4 font-body-bold text-[13px] uppercase text-ink-muted">Konsep Kunci</Text>
            <View className="gap-1.5">
              {level.keyConcepts.map((k, i) => (
                <Chip key={k} label={k} tone="muted" icon={CONCEPT_ICONS[i % CONCEPT_ICONS.length]} />
              ))}
            </View>
          </>
        ) : null}

        <View className="mt-4 flex-row items-center gap-3 rounded-3xl bg-sun-soft px-4 py-3">
          <Ionicons name="star" size={22} color={colors.ink} />
          <View>
            <Text className="font-body-bold text-[15px] text-sun-ink">+{level.xpBonus} XP Bonus</Text>
            <Text className="font-body-md text-[13px] text-sun-ink">
              {level.materials.length} materi · {total} soal
            </Text>
          </View>
        </View>

        <Button title="Mulai Belajar" iconRight="arrow-forward" onPress={start} className="mt-4" />
        <Button title="Lihat Silabus Lengkap" variant="ghost" onPress={() => router.replace(`/review/${level.id}`)} className="mt-1" />
      </View>
    </View>
  );
}
