import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import { InfoBox } from '@/components/learning/InfoBox';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { RichText } from '@/components/ui/RichText';
import { Screen } from '@/components/ui/Screen';
import { colors } from '@/constants/theme';
import { useLevel } from '@/hooks/useModule';

/** Review Materi: baca ulang semua materi dalam satu level (tanpa soal). */
export default function Review() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { level } = useLevel(Number(levelId));

  return (
    <Screen scroll>
      <View className="flex-row items-center gap-3 py-3">
        <Pressable onPress={() => router.back()} hitSlop={10} className="h-9 w-9 items-center justify-center rounded-full bg-white/70">
          <Ionicons name="arrow-back" size={20} color={colors.night} />
        </Pressable>
        <Text className="flex-1 font-heading text-lg text-night" numberOfLines={1}>
          {level ? `${level.order}. ${level.title}` : 'Materi'}
        </Text>
      </View>
      {level && level.materials.length === 0 ? <EmptyState title="Materi belum diisi" /> : null}
      {level?.materials
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((m, i) => (
          <Card key={m.id} className="mb-6">
            <Text className="font-mono-bold text-[11px] uppercase text-sky-ink">Materi {i + 1}</Text>
            <Text className="mb-2 mt-1 font-heading text-xl text-night">{m.title}</Text>
            {m.paragraphs.map((p, j) => (
              <RichText key={j} className="mb-2">
                {p}
              </RichText>
            ))}
            {m.realExample ? <InfoBox kind="example" text={m.realExample} /> : null}
            {m.code ? <CodeBlock code={m.code} /> : null}
            {m.note ? <InfoBox kind="note" text={m.note} /> : null}
          </Card>
        ))}
    </Screen>
  );
}
