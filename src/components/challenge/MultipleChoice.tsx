import { Pressable, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import type { MultipleChoiceChallenge } from '@/types/content';

interface Props {
  challenge: MultipleChoiceChallenge;
  value: string | null;
  onChange: (v: string) => void;
  disabled?: boolean;
}

/** Soal Pilihan Ganda (opsi A–D). */
export function MultipleChoice({ challenge, value, onChange, disabled }: Props) {
  return (
    <View>
      {challenge.code ? <CodeBlock code={challenge.code} /> : null}
      <View className="mt-2 gap-3">
        {challenge.options.map((o) => {
          const selected = value === o.id;
          return (
            <Pressable
              key={o.id}
              disabled={disabled}
              onPress={() => onChange(o.id)}
              className={`flex-row items-center gap-3 rounded-2xl border-2 px-3 py-3.5 ${
                selected ? 'border-sun bg-white' : 'border-white/70 bg-white/60'
              }`}
            >
              <View className={`h-8 w-8 items-center justify-center rounded-full ${selected ? 'bg-sun' : 'bg-lavender'}`}>
                <Text className="font-heading text-sm text-night">{o.id}</Text>
              </View>
              <Text className="flex-1 font-mono text-[14px] text-night">{o.text}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
