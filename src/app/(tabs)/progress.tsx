import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { Title } from '@/components/ui/Title';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useLearningPath } from '@/hooks/useLearningPath';
import { todayKey } from '@/lib/date';
import { accuracy } from '@/services/gamificationRules';
import { useProgressStore } from '@/stores/progressStore';

/** Tab Progress — XP, target harian, streak, dan akurasi per level. (PIC: Front End 2, desain belum ada di wireframe) */
export default function Progress() {
  const { nodes, completedCount } = useLearningPath();
  const { totalXp, dailyXp, lastActiveDate, currentStreak, bestStreak } = useProgressStore();
  const todayXp = lastActiveDate === todayKey() ? dailyXp : 0;

  return (
    <Screen scroll edges={['top']}>
      <Title className="mb-4 mt-4">Progress</Title>

      <View className="flex-row gap-3">
        <Stat icon="star" color={colors.amber} value={String(totalXp)} label="Total XP" />
        <Stat icon="flame" color={colors.amber} value={`${currentStreak} hari`} label={`Rekor ${bestStreak} hari`} />
        <Stat icon="checkmark-circle" color={colors.leaf} value={`${completedCount}/${nodes.length}`} label="Level" />
      </View>

      <Card className="mt-4">
        <View className="flex-row justify-between">
          <Text className="font-heading text-base text-night">Target harian</Text>
          <Text className="font-mono-bold text-sm text-night">
            {Math.min(todayXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
          </Text>
        </View>
        <ProgressBar value={todayXp / DAILY_XP_TARGET} className="mt-3" />
      </Card>

      <Text className="mb-2 mt-6 font-heading text-lg text-night">Per level</Text>
      <View className="gap-2">
        {nodes.map(({ level, state, progress }) => {
          const total = level.challenges.length;
          const solved = progress?.solvedChallengeIds.length ?? 0;
          return (
            <Card key={level.id}>
              <View className="flex-row justify-between gap-2">
                <Text className="flex-1 font-heading text-sm text-night">
                  {level.order}. {level.title}
                </Text>
                <Text className="font-mono text-xs text-night/70">
                  {state === 'locked' ? 'Terkunci' : progress ? `Akurasi ${accuracy(progress)}%` : 'Belum mulai'}
                </Text>
              </View>
              <ProgressBar value={total ? solved / total : 0} className="mt-2" />
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function Stat({ icon, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string; label: string }) {
  return (
    <Card className="flex-1 items-center p-3">
      <Ionicons name={icon} size={20} color={color} />
      <Text className="mt-1 font-mono-bold text-lg text-night">{value}</Text>
      <Text className="text-center font-body text-[11px] text-night/70">{label}</Text>
    </Card>
  );
}
