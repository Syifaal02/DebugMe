import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LevelNode, NODE_CENTER_Y, NODE_ROW_HEIGHT, OFFSETS } from '@/components/learning/LevelNode';
import { AppHeader } from '@/components/ui/AppHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PressableScale } from '@/components/ui/PressableScale';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DAILY_XP_TARGET } from '@/constants/gamification';
import { colors } from '@/constants/theme';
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
  const activeIndex = nodes.findIndex((n) => n.state === 'active');

  useFocusEffect(useCallback(() => refreshHearts(), [refreshHearts]));

  return (
    <View className="flex-1 bg-surface">
      <AppHeader />
      <ScrollView contentContainerClassName="px-5 pb-10 pt-4" showsVerticalScrollIndicator={false}>
        {loading ? <ActivityIndicator className="mt-10" color={colors.primary} /> : null}
        {error ? <Text className="mt-6 font-body-md text-danger">{error}</Text> : null}

        {module ? (
          <>
            <Card className="p-5">
              <View className="flex-row items-center justify-between">
                <Chip label={module.title} icon="book-outline" tone="sun" />
                <Chip label={`${percent}% Selesai`} tone="soft" />
              </View>
              <Text className="mt-4 font-body-xb text-2xl text-ink">Petualangan Percabangan</Text>
              <ProgressBar value={percent / 100} className="mt-4" />
              <View className="mt-4 flex-row justify-between">
                <Legend dot={colors.mint} label={`${completedCount} Selesai`} />
                <Legend dot={colors.sunDark} label={activeIndex >= 0 ? `Level ${activeIndex + 1} Aktif` : 'Semua Selesai'} active />
                <Legend dot={colors.surfaceLine} label={`${lockedCount} Terkunci`} muted />
              </View>
            </Card>

            <PressableScale onPress={() => router.push('/(tabs)/progress')} className="mt-4" hoverScale={1.02} pressScale={0.97}>
              <Card className="flex-row items-center gap-4 py-3.5">
                <Ionicons name="flag" size={22} color={colors.primary} />
                <View className="flex-1">
                  <View className="flex-row justify-between">
                    <Text className="font-body-sb text-[15px] text-ink">Target harian</Text>
                    <Text className="font-body-md text-[15px] text-ink-soft">
                      {Math.min(todayXp, DAILY_XP_TARGET)}/{DAILY_XP_TARGET} XP
                    </Text>
                  </View>
                  <ProgressBar value={todayXp / DAILY_XP_TARGET} className="mt-2 h-2" />
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.inkSoft} />
              </Card>
            </PressableScale>

            <LearningPath nodes={nodes} />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Legend({ dot, label, active, muted }: { dot: string; label: string; active?: boolean; muted?: boolean }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dot }} />
      <Text className={`text-sm ${active ? 'font-body-sb text-primary' : muted ? 'font-body text-ink-muted' : 'font-body text-ink-soft'}`}>
        {label}
      </Text>
    </View>
  );
}

/** Peta level zig-zag + jalur putus-putus di belakangnya. */
function LearningPath({ nodes }: { nodes: ReturnType<typeof useLearningPath>['nodes'] }) {
  const [width, setWidth] = useState(0);
  const cx = (i: number) => width / 2 + OFFSETS[i % OFFSETS.length];
  const cy = (i: number) => i * NODE_ROW_HEIGHT + NODE_CENTER_Y;
  const d = nodes
    .slice(1)
    .map((_, k) => {
      const i = k + 1;
      // keluar dari sisi bawah node sebelumnya, melengkung, lalu masuk ke node berikutnya (ke arah node berikutnya)
      const dir = cx(i) >= cx(i - 1) ? 1 : -1;
      const x0 = cx(i - 1) + dir * 30;
      const y0 = cy(i - 1) + 34;
      return `M ${x0} ${y0} C ${x0 + dir * 70} ${y0 + 110} ${cx(i) - dir * 90} ${cy(i) - 90} ${cx(i)} ${cy(i)}`;
    })
    .join(' ');

  return (
    <View className="mt-10" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && nodes.length > 1 ? (
        <Svg width={width} height={nodes.length * NODE_ROW_HEIGHT} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Path d={d} stroke={colors.surfaceLine} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" fill="none" />
        </Svg>
      ) : null}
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
  );
}
