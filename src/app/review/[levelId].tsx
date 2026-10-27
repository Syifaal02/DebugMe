import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import { InfoBox } from '@/components/learning/InfoBox';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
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
    <Screen
      scroll
      className="pt-5"
      header={
        <View className="flex-row items-center gap-4 border-b border-surface-low px-5 py-4">
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={26} color={colors.ink} />
          </Pressable>
          <Text className="flex-1 font-body-bold text-xl text-ink" numberOfLines={1}>
            {level ? `${level.order}. ${level.title}` : 'Materi'}
          </Text>
        </View>
      }
    >
      {level && level.materials.length === 0 ? <EmptyState title="Materi belum diisi" /> : null}
      {level?.materials
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((m, i) => (
          <Card key={m.id} className="mb-5 p-5">
            <Chip label={`Materi ${i + 1}`} icon="school" tone="sky" />
            <Text className="mb-2 mt-3 font-body-xb text-2xl text-ink">{m.title}</Text>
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
