import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { CodeSnippet } from '@/types/content';

export const BLANK = '___';

interface Props {
  code: CodeSnippet;
  /** Render pengganti untuk `___` (dipakai soal Lengkapi Kode). */
  renderBlank?: () => ReactNode;
}

/** Code block bergaya editor (titik merah-kuning-hijau, nama file, nomor baris). */
export function CodeBlock({ code, renderBlank }: Props) {
  const lines = code.source.split('\n');
  return (
    <View className="my-3 overflow-hidden rounded-xl border-2 border-white/70 bg-code-bg">
      <View className="flex-row items-center gap-2 border-b border-white/10 px-3 py-2">
        <View className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <View className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <View className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <View className="ml-2 flex-row items-center gap-1 rounded bg-white/10 px-2 py-0.5">
          <Ionicons name="document-text-outline" size={11} color="#E4E4F0" />
          <Text className="font-mono text-[11px] text-code-text">{code.filename}</Text>
        </View>
        <Text className="ml-auto font-mono-bold text-[11px] text-sun">Bahasa C</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="px-3 py-3">
          {lines.map((line, i) => {
            const segments = renderBlank ? line.split(BLANK) : [line];
            return (
              <View key={i} className="min-h-[22px] flex-row items-center">
                <Text className="w-6 font-mono text-[12px] text-code-comment">{i + 1}</Text>
                {segments.map((seg, j) => (
                  <View key={j} className="flex-row items-center">
                    <Text className="font-mono text-[13px] text-code-text">{seg}</Text>
                    {renderBlank && j < segments.length - 1 ? renderBlank() : null}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
