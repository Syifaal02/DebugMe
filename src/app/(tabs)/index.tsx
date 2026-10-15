import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { LevelNode } from '@/components/learning/LevelNode';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { StatBadges } from '@/components/ui/StatBadges';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { colors, titleShadow } from '@/constants/theme';
import { useLearningPath } from '@/hooks/useLearningPath';
import { todayKey } from '@/lib/date';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';

/** Home / Learning Path. (PIC: Front End 2) */
export default function Home() {
  const { module, nodes, loading, error, completedCount, lockedCount, percent } = useLearningPath();
  const { dailyXp, lastActiveDate } = useProgressStore();
  const refreshHearts = useHeartStore((s) => s.refresh);
  const todayXp = lastActiveDate === todayKey() ? dailyXp : 0;

  useFocusEffect(useCallback(() => refreshHearts(), [refreshHearts]));

  return (
    <Screen scroll edges={['top']}>
      <View className="flex-row items-center justify-between py-3">
        <Text className="font-display text-3xl text-white" style={titleShadow}>
          Debug<Text className="text-sun">Me</Text>
        </Text>
        <View className="flex-row items-center gap-2">
          <StatBadges />
          <Pressable onPress={() => router.push('/profile')} className="h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-sun">
            <Ionicons name="person" size={16} color={colors.night} />
          </Pressable>
        </View>
      </View>

      {loading ? <ActivityIndicator className="mt-10" color={colors.night} /> : null}
      {error ? <Text className="mt-6 font-body text-danger">{error}</Text> : null}

      {module ? (
        <>
          <Card className="mt-2">
            <View className="flex-row items-center justify-between">
              <Chip label={module.title} icon="book" tone="accent" />
              <Chip label={`${percent}% selesai`} tone="brand" />
            </View>
            <Text className="mt-3 font-heading text-xl text-night">Petualangan Percabangan</Text>
            <ProgressBar value={percent / 100} className="mt-3" />
            <View className="mt-3 flex-row justify-between">
              <Legend color={colors.leaf} label={`${completedCount} Selesai`} />
              <Legend color={colors.sun} label={`${nodes.length - completedCount - lockedCount} Aktif`} />
              <Legend color={colors.inkMuted} label={`${lockedCount} Terkunci`} />
            </View>
          </Card>

          <Pressable onPress={() => router.push('/(tabs)/progress')} className="mt-3">
            <Card className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-sun">
                <Ionicons name="flag" size={16} color={colors.night} />
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between">
                  <Text className="font-heading text-sm text-night">Target harian</Text>
                  <Text className="font-mono-bold text-xs text-night">
                    {Math.min(todayXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
                  </Text>
                </View>
                <ProgressBar value={todayXp / DAILY_XP_TARGET} className="mt-2" />
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.night} />
            </Card>
          </Pressable>

          <View className="mt-4">
            {nodes.map(({ level, state }, i) => (
              <LevelNode
                key={level.id}
                index={i}
                title={level.title}
                challengeCount={level.challenges.length}
                state={state}
                onPress={() => router.push(`/level/${level.id}`)}
              />
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="font-body text-[12px] text-night">{label}</Text>
    </View>
  );
}
