import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import { InfoBox } from '@/components/learning/InfoBox';
import { LessonHeader } from '@/components/learning/LessonHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { RichText } from '@/components/ui/RichText';
import { Screen } from '@/components/ui/Screen';
import { colors } from '@/constants/theme';
import { useLevel } from '@/hooks/useModule';

/** Microlearning: Pelajari Konsep → Lihat Contoh Penerapan → Lanjutkan Materi → Interactive Challenge. */
export default function Learn() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { level, loading } = useLevel(Number(levelId));
  const [index, setIndex] = useState(0);

  if (loading || !level) return <ActivityIndicator className="flex-1 bg-surface" color={colors.primary} />;
  const materials = [...level.materials].sort((a, b) => a.order - b.order);
  const m = materials[index];
  const isLast = index >= materials.length - 1;

  const next = () => (isLast ? router.replace(`/lesson/${level.id}/challenge`) : setIndex((i) => i + 1));

  return (
    <Screen
      scroll
      className="pt-5"
      header={<LessonHeader progress={materials.length ? index / materials.length : 0} />}
      footer={<Button title="LANJUTKAN" iconRight="arrow-forward" onPress={next} />}
    >
      {!m ? (
        <EmptyState title="Materi belum diisi" message={`Tambahkan materi di src/content/levels/ untuk level "${level.title}".`} />
      ) : (
        <View>
          <Chip label={`Level ${level.order} • Materi ${index + 1}/${materials.length}`} icon="school" tone="sky" />
          <Text className="mb-3 mt-3 font-body-xb text-[30px] leading-10 text-ink">{m.title}</Text>
          {m.paragraphs.map((p, i) => (
            <RichText key={i} className="mb-3">
              {p}
            </RichText>
          ))}
          {m.realExample ? <InfoBox kind="example" text={m.realExample} /> : null}
          {m.code ? <CodeBlock code={m.code} /> : null}
          {m.note ? <InfoBox kind="note" text={m.note} /> : null}
        </View>
      )}
    </Screen>
  );
}
