import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Mascot } from '@/components/ui/Mascot';
import { RichText } from '@/components/ui/RichText';

/** Kotak "Contoh Nyata" (dengan maskot) atau "Catatan". */
export function InfoBox({ kind, text }: { kind: 'example' | 'note'; text: string }) {
  if (kind === 'example') {
    return (
      <View className="my-2 flex-row gap-3 rounded-xl border border-white/70 bg-white/60 p-3">
        <Mascot size={48} />
        <View className="flex-1">
          <View className="mb-1 flex-row items-center gap-1 self-start rounded-full bg-sun px-2 py-0.5">
            <Ionicons name="bulb-outline" size={11} color="#0F0069" />
            <Text className="font-mono-bold text-[11px] text-night">Contoh Nyata</Text>
          </View>
          <RichText className="italic text-night">{text}</RichText>
        </View>
      </View>
    );
  }
  return (
    <View className="my-2 flex-row gap-3 rounded-xl border border-white/70 bg-lavender/80 p-3">
      <Ionicons name="information-circle" size={20} color="#38BDF8" />
      <View className="flex-1">
        <RichText>{`**Catatan:** ${text}`}</RichText>
      </View>
    </View>
  );
}
