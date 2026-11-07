import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
import { PressableScale } from '@/components/ui/PressableScale';
import { colors, monoText } from '@/constants/theme';
import type { FillCodeChallenge } from '@/types/content';

interface Props {
  challenge: FillCodeChallenge;
  value: string | null;
  onChange: (v: string | null) => void;
  disabled?: boolean;
}

/** Soal Lengkapi Kode: pilih token operator untuk mengisi `___`. */
export function FillCode({ challenge, value, onChange, disabled }: Props) {
  return (
    <View>
      <CodeBlock
        code={challenge.code}
        renderBlank={() => (
          <View className="mx-1.5 min-w-[64px] items-center rounded-full border-2 border-dashed border-sun bg-[#4B4A3C] px-3">
            <Text className="font-mono-bold text-[14px] leading-6 text-sun" style={monoText}>
              {value ?? ' '}
            </Text>
          </View>
        )}
      />
      <Pressable
        disabled={disabled || !value}
        onPress={() => onChange(null)}
        className="mb-4 flex-row items-center gap-1.5 self-end rounded-full bg-surface-mid px-4 py-2"
      >
        <Ionicons name="arrow-undo-outline" size={16} color={colors.inkSoft} />
        <Text className="font-body-md text-sm text-ink-soft">Urungkan</Text>
      </Pressable>
      <View className="flex-row flex-wrap gap-3">
        {challenge.options.map((tok, i) => {
          const selected = value === tok;
          return (
            <PressableScale
              key={`${tok}-${i}`}
              disabled={disabled}
              onPress={() => onChange(tok)}
              className="min-w-[70px] flex-1"
              hoverScale={1.05}
              pressScale={0.92}
            >
              <View
                className={`h-16 items-center justify-center rounded-3xl border-b-[5px] ${
                  selected ? 'border-sun-dark bg-sun' : 'border-surface-edge bg-white'
                }`}
              >
                <Text className="font-mono-bold text-lg text-ink" style={monoText}>
                  {tok}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
