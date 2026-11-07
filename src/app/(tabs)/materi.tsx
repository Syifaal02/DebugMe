import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { PressableScale } from '@/components/ui/PressableScale';
import { colors } from '@/constants/theme';
import { useLearningPath } from '@/hooks/useLearningPath';

/** Tab Materi — Review Materi level yang sudah terbuka/selesai. (PIC: Front End 1) */
export default function Materi() {
  const { nodes } = useLearningPath();
  const available = nodes.filter((n) => n.state !== 'locked');

  return (
    <View className="flex-1 bg-surface">
      <AppHeader />
      <ScrollView contentContainerClassName="px-5 pb-10 pt-5" showsVerticalScrollIndicator={false}>
        <Text className="font-body-xb text-2xl text-ink">Materi</Text>
        <Text className="mb-4 mt-1 font-body text-sm text-ink-soft">Baca ulang materi yang sudah kamu buka.</Text>
        {available.length === 0 ? <EmptyState title="Belum ada materi" /> : null}
        <View className="gap-3">
          {nodes.map(({ level, state }) => {
            const locked = state === 'locked';
            const done = state === 'completed';
            return (
              <PressableScale key={level.id} shake={locked} hoverScale={1.02} pressScale={0.97} onPress={() => !locked && router.push(`/review/${level.id}`)}>
                <Card className={`flex-row items-center gap-4 ${locked ? 'opacity-60' : ''}`}>
                  <View
                    className={`h-12 w-12 items-center justify-center rounded-full ${done ? 'bg-mint-bright' : locked ? 'bg-surface-high' : 'bg-sky-soft'}`}
                  >
                    <Ionicons
                      name={locked ? 'lock-closed' : done ? 'checkmark' : 'book-outline'}
                      size={20}
                      color={done ? colors.mint : locked ? colors.inkFaint : colors.primary}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="font-body-bold text-base text-ink">
                      {level.order}. {level.title}
                    </Text>
                    <Text className="font-body text-[13px] text-ink-muted">{level.materials.length} materi</Text>
                  </View>
                  {!locked ? <Ionicons name="chevron-forward" size={18} color={colors.inkSoft} /> : null}
                </Card>
              </PressableScale>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
