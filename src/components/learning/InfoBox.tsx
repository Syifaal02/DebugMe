import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { MascotHead } from '@/components/ui/Mascot';
import { RichText } from '@/components/ui/RichText';
import { cardShadow, colors } from '@/constants/theme';

/** Kotak "Contoh Nyata" (dengan kepala maskot) atau "Catatan" (ikon lampu). */
export function InfoBox({ kind, text }: { kind: 'example' | 'note'; text: string }) {
  if (kind === 'example') {
    return (
      <View className="my-2 flex-row gap-3 rounded-3xl bg-white p-4" style={cardShadow}>
        <MascotHead size={56} />
        <View className="flex-1">
          <Chip label="Contoh Nyata" icon="bulb-outline" tone="contoh" className="mb-1.5" />
          <RichText className="font-body-sb italic text-ink">{text}</RichText>
        </View>
      </View>
    );
  }
  return (
    <View className="my-2 flex-row items-start gap-3 rounded-3xl bg-surface-low p-4">
      <View className="h-11 w-11 items-center justify-center rounded-full bg-white">
        <Ionicons name="bulb" size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <RichText className="text-ink">{`**Catatan:** ${text}`}</RichText>
      </View>
    </View>
  );
}
