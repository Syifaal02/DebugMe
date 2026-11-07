import { Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import { PressableScale } from '@/components/ui/PressableScale';
import { monoText } from '@/constants/theme';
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
      <View className="mt-1 gap-3">
        {challenge.options.map((o) => {
          const selected = value === o.id;
          return (
            <PressableScale
              key={o.id}
              disabled={disabled}
              onPress={() => onChange(o.id)}
              hoverScale={1.02}
              pressScale={0.97}
            >
              <View
                className={`min-h-[64px] flex-row items-center gap-4 rounded-3xl px-4 py-3 ${
                  selected
                    ? 'border-2 border-b-[5px] border-sky-light bg-sky-tint'
                    : 'border-b-[5px] border-surface-line bg-white'
                }`}
              >
                <View
                  className={`h-10 w-10 items-center justify-center rounded-full ${selected ? 'bg-primary' : 'bg-sky-soft'}`}
                >
                  <Text
                    className={`font-body-bold text-sm ${selected ? 'text-white' : 'text-primary-deep'}`}
                  >
                    {o.id}
                  </Text>
                </View>
                <Text className="flex-1 font-mono text-base text-ink" style={monoText}>
                  {o.text}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
