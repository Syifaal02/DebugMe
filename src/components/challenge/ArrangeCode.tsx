import { Pressable, Text, View } from 'react-native';
import { monoText } from '@/constants/theme';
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
      <View className="min-h-[150px] gap-2 bg-code-bg p-4">
        {value.length === 0 ? (
          <Text className="font-mono text-sm italic text-code-comment">{'// ketuk potongan kode di bawah'}</Text>
        ) : null}
        {value.map((id, i) => (
          <Pressable key={id} disabled={disabled} onPress={() => onChange(value.filter((v) => v !== id))} className="flex-row">
            <Text className="w-7 font-mono text-[13px] text-code-comment">{i + 1}</Text>
            <Text className="font-mono text-[14px] text-code-text" style={monoText}>
              {byId[id]}
            </Text>
          </Pressable>
        ))}
      </View>
      <View className="mt-4 flex-row flex-wrap gap-3">
        {remaining.map((f) => (
          <Pressable
            key={f.id}
            disabled={disabled}
            onPress={() => onChange([...value, f.id])}
            className="rounded-2xl border-b-[5px] border-surface-edge bg-white px-4 py-3"
          >
            <Text className="font-mono-bold text-[14px] text-ink" style={monoText}>
              {f.text}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
