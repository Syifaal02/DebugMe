import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useLearningPath } from '@/hooks/useLearningPath';
import { todayKey } from '@/lib/date';
import { accuracy, effectiveStreak } from '@/services/gamificationRules';
import { useProgressStore } from '@/stores/progressStore';

/** Tab Progress — XP, target harian, streak, dan akurasi per level. (PIC: Front End 2, desain belum ada di wireframe) */
export default function Progress() {
  const { nodes, completedCount } = useLearningPath();
  const progress = useProgressStore();
  const { totalXp, dailyXp, lastActiveDate, bestStreak } = progress;
  const currentStreak = effectiveStreak(progress);
  const todayXp = lastActiveDate === todayKey() ? dailyXp : 0;

  return (
    <View className="flex-1 bg-surface">
      <AppHeader />
      <ScrollView contentContainerClassName="px-5 pb-10 pt-5" showsVerticalScrollIndicator={false}>
        <Text className="mb-4 font-body-xb text-2xl text-ink">Progress</Text>

        <View className="flex-row gap-3">
          <Stat icon="star" bg="bg-sun" color={colors.ink} value={String(totalXp)} label="Total XP" />
          <Stat icon="flame" bg="bg-sky-soft" color={colors.flame} value={`${currentStreak} hari`} label={`Rekor ${bestStreak} hari`} />
          <Stat icon="checkmark-circle" bg="bg-mint-bright" color={colors.mint} value={`${completedCount}/${nodes.length}`} label="Level" />
        </View>

        <Card className="mt-4">
          <View className="flex-row items-center gap-3">
            <Ionicons name="flag" size={20} color={colors.primary} />
            <Text className="flex-1 font-body-sb text-[15px] text-ink">Target harian</Text>
            <Text className="font-body-md text-[15px] text-ink-soft">
              {Math.min(todayXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
            </Text>
          </View>
          <ProgressBar value={todayXp / DAILY_XP_TARGET} className="mt-3" gradient />
        </Card>

        <Text className="mb-3 mt-6 font-body-bold text-xl text-ink">Per level</Text>
        <View className="gap-3">
          {nodes.map(({ level, state, progress }) => {
            const total = level.challenges.length;
            const solved = progress?.solvedChallengeIds.length ?? 0;
            return (
              <Card key={level.id}>
                <View className="flex-row justify-between gap-2">
                  <Text className={`flex-1 font-body-bold text-[15px] ${state === 'locked' ? 'text-ink-muted' : 'text-ink'}`}>
                    {level.order}. {level.title}
                  </Text>
                  <Text className="font-body-md text-[13px] text-ink-muted">
                    {state === 'locked' ? 'Terkunci' : progress ? `Akurasi ${accuracy(progress)}%` : 'Belum mulai'}
                  </Text>
                </View>
                <ProgressBar value={total ? solved / total : 0} className="mt-3 h-2" />
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ icon, bg, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; bg: string; color: string; value: string; label: string }) {
  return (
    <Card className="flex-1 items-center p-3">
      <View className={`h-10 w-10 items-center justify-center rounded-full ${bg}`}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text className="mt-2 font-body-xb text-lg text-ink">{value}</Text>
      <Text className="text-center font-body text-[12px] text-ink-muted">{label}</Text>
    </Card>
  );
}
