import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { CodeBlock } from '@/components/learning/CodeBlock';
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
          <View className="mx-1 min-w-[40px] items-center rounded-md border border-dashed border-sun bg-sun/20 px-2">
            <Text className="font-mono-bold text-[13px] text-sun">{value ?? ' '}</Text>
          </View>
        )}
      />
      <Pressable
        disabled={disabled || !value}
        onPress={() => onChange(null)}
        className="mb-3 flex-row items-center gap-1 self-end rounded-full bg-white/70 px-3 py-1"
      >
        <Ionicons name="arrow-undo" size={12} color="#0F0069" />
        <Text className="font-mono text-xs text-night">Urungkan</Text>
      </Pressable>
      <View className="flex-row flex-wrap gap-2">
        {challenge.options.map((tok, i) => (
          <Pressable
            key={`${tok}-${i}`}
            disabled={disabled}
            onPress={() => onChange(tok)}
            className={`min-w-[70px] flex-1 items-center rounded-xl border-b-4 px-3 py-3 ${
              value === tok ? 'border-sun-dark bg-sun' : 'border-lavender bg-white/90'
            }`}
          >
            <Text className="font-mono-bold text-[15px] text-night">{tok}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
