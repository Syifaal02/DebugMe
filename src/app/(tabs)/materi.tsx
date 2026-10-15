import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { Title } from '@/components/ui/Title';
import { colors } from '@/constants/theme';
import { useLearningPath } from '@/hooks/useLearningPath';

/** Tab Materi — Review Materi level yang sudah terbuka/selesai. (PIC: Front End 1) */
export default function Materi() {
  const { nodes } = useLearningPath();
  const available = nodes.filter((n) => n.state !== 'locked');

  return (
    <Screen scroll edges={['top']}>
      <Title className="mt-4">Materi</Title>
      <Text className="mb-4 font-body text-sm text-night">Baca ulang materi yang sudah kamu buka.</Text>
      {available.length === 0 ? <EmptyState title="Belum ada materi" /> : null}
      <View className="gap-3">
        {nodes.map(({ level, state }) => {
          const locked = state === 'locked';
          const done = state === 'completed';
          return (
            <Pressable key={level.id} disabled={locked} onPress={() => router.push(`/review/${level.id}`)}>
              <Card className={`flex-row items-center gap-3 ${locked ? 'opacity-50' : ''}`}>
                <View className={`h-11 w-11 items-center justify-center rounded-xl ${done ? 'bg-lavender' : 'bg-sun'}`}>
                  <Ionicons
                    name={locked ? 'lock-closed' : done ? 'checkmark' : 'book-outline'}
                    size={18}
                    color={done ? colors.leafDark : colors.night}
                  />
                </View>
                <View className="flex-1">
                  <Text className="font-heading text-base text-night">
                    {level.order}. {level.title}
                  </Text>
                  <Text className="font-mono text-xs text-night/60">{level.materials.length} materi</Text>
                </View>
                {!locked ? <Ionicons name="chevron-forward" size={16} color={colors.night} /> : null}
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
