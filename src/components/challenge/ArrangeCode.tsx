import { Pressable, Text, View } from 'react-native';
import type { ArrangeCodeChallenge } from '@/types/content';

interface Props {
  challenge: ArrangeCodeChallenge;
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}

/**
 * Soal Susun Potongan Kode (fitur pendukung).
 * Versi awal: ketuk potongan untuk menyusun, ketuk lagi untuk melepas.
 * TODO(Front End 1): ganti menjadi drag & drop dengan react-native-gesture-handler + reanimated.
 */
export function ArrangeCode({ challenge, value, onChange, disabled }: Props) {
  const remaining = challenge.fragments.filter((f) => !value.includes(f.id));
  const byId = Object.fromEntries(challenge.fragments.map((f) => [f.id, f.text]));
  return (
    <View>
      <View className="min-h-[140px] gap-2 rounded-xl border-2 border-white/70 bg-code-bg p-3">
        {value.length === 0 ? (
          <Text className="font-mono text-xs text-code-comment">// ketuk potongan kode di bawah</Text>
        ) : null}
        {value.map((id) => (
          <Pressable key={id} disabled={disabled} onPress={() => onChange(value.filter((v) => v !== id))}>
            <Text className="font-mono text-[13px] text-code-text">{byId[id]}</Text>
          </Pressable>
        ))}
      </View>
      <View className="mt-4 flex-row flex-wrap gap-2">
        {remaining.map((f) => (
          <Pressable
            key={f.id}
            disabled={disabled}
            onPress={() => onChange([...value, f.id])}
            className="rounded-lg border-b-4 border-lavender bg-white/90 px-3 py-2"
          >
            <Text className="font-mono text-[13px] text-night">{f.text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
