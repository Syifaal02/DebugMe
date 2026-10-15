import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';

interface Props {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'brand' | 'accent' | 'success' | 'danger' | 'muted';
}

// Chip ala "{ if ? else }" & "true" di Figma: font mono, titik/ikon berwarna.
const tones = {
  brand: { box: 'bg-white/90', text: 'text-night-soft', icon: colors.amber },
  accent: { box: 'bg-sun', text: 'text-night', icon: colors.night },
  success: { box: 'bg-lavender/80', text: 'text-leaf-dark', icon: colors.leaf },
  danger: { box: 'bg-danger-light', text: 'text-danger', icon: colors.danger },
  muted: { box: 'bg-white/60', text: 'text-night', icon: colors.skyInk },
};

export function Chip({ label, icon, tone = 'brand' }: Props) {
  const t = tones[tone];
  return (
    <View className={`flex-row items-center self-start gap-1.5 rounded-full px-3 py-1 ${t.box}`}>
      {icon ? (
        <Ionicons name={icon} size={12} color={t.icon} />
      ) : (
        <View className="h-2 w-2 rounded-full" style={{ backgroundColor: t.icon }} />
      )}
      <Text className={`font-mono-bold text-[12px] ${t.text}`}>{label}</Text>
    </View>
  );
}
