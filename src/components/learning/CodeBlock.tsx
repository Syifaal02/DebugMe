import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { monoText } from '@/constants/theme';
import type { CodeSnippet } from '@/types/content';

export const BLANK = '___';

interface Props {
  code: CodeSnippet;
  /** Render pengganti untuk `___` (dipakai soal Lengkapi Kode). */
  renderBlank?: () => ReactNode;
}

// Warna syntax highlighting (tema gelap seperti di prototype).
const SYNTAX = {
  keyword: '#C792EA',
  control: '#FF6B81',
  func: '#82AAFF',
  string: '#C3E88D',
  number: '#FFCB6B',
  preproc: '#89DDFF',
  comment: '#676E95',
  plain: '#E4E6F0',
} as const;

const TOKEN = /(\/\/.*$)|("(?:\\.|[^"\\])*")|(#\s*\w+(?:\s*<[^>]*>)?)|\b(int|float|double|char|void|long|short|unsigned|const|bool)\b|\b(return|if|else|switch|case|break|default|for|while|do|continue)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\s*\()/g;

/** Pecah satu baris kode C menjadi potongan berwarna. */
function highlight(line: string): { text: string; color: string; italic?: boolean }[] {
  const out: { text: string; color: string; italic?: boolean }[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: line.slice(last, i), color: SYNTAX.plain });
    const [, comment, str, pre, kw, ctrl, num, fn] = m;
    if (comment) out.push({ text: comment, color: SYNTAX.comment, italic: true });
    else if (str) out.push({ text: str, color: SYNTAX.string });
    else if (pre) out.push({ text: pre, color: SYNTAX.preproc });
    else if (kw) out.push({ text: kw, color: SYNTAX.keyword });
    else if (ctrl) out.push({ text: ctrl, color: SYNTAX.control });
    else if (num) out.push({ text: num, color: SYNTAX.number });
    else if (fn) out.push({ text: fn, color: SYNTAX.func });
    last = i + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last), color: SYNTAX.plain });
  return out;
}

function CodeText({ source }: { source: string }) {
  return (
    <Text className="font-mono text-[14px] leading-6" style={monoText}>
      {highlight(source).map((t, i) => (
        <Text key={i} style={{ color: t.color, fontStyle: t.italic ? 'italic' : 'normal' }}>
          {t.text}
        </Text>
      ))}
    </Text>
  );
}

/** Code block bergaya editor: titik merah-kuning-hijau, tab nama file, "Bahasa C", nomor baris, warna sintaks. */
export function CodeBlock({ code, renderBlank }: Props) {
  const lines = code.source.split('\n');
  return (
    <View className="my-3 overflow-hidden bg-code-bg">
      <View className="flex-row items-center gap-2 bg-code-head px-3 py-2.5">
        <View className="h-3 w-3 rounded-full bg-[#FF5F57]" />
        <View className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
        <View className="h-3 w-3 rounded-full bg-[#28C840]" />
        <View className="ml-2 flex-row items-center gap-1.5 rounded-md bg-code-tab px-2.5 py-1">
          <Ionicons name="document-text-outline" size={13} color="#82AAFF" />
          <Text className="font-mono-bold text-[13px] text-code-text">{code.filename}</Text>
        </View>
        <View className="ml-auto flex-row items-center gap-1">
          <Ionicons name="code-slash-outline" size={13} color="#8BD3FF" />
          <Text className="font-body-md text-[12px] text-sky-light">Bahasa C</Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="px-4 py-3">
          {lines.map((line, i) => {
            const segments = renderBlank ? line.split(BLANK) : [line];
            return (
              <View key={i} className="min-h-[24px] flex-row items-center">
                <Text className="w-7 font-mono text-[13px] text-code-comment">{i + 1}</Text>
                {segments.map((seg, j) => (
                  <View key={j} className="flex-row items-center">
                    <CodeText source={seg} />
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
