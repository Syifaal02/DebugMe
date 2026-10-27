import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';

type Tone = 'sun' | 'sky' | 'pale' | 'soft' | 'muted' | 'mint' | 'contoh';

interface Props {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: Tone;
  className?: string;
}

// Semua varian chip di prototype:
// sun = "MODUL 1", "PILIHAN GANDA", "MULAI" · sky = "LEVEL 1 • MATERI 1/3" · pale = "BELAJAR"
// soft = "0% Selesai" · muted = konsep kunci & "5 soal" · mint = "Level baru terbuka" · contoh = "Contoh Nyata"
const tones: Record<Tone, { box: string; text: string; icon: string }> = {
  sun: { box: 'bg-sun border-b-2 border-sun-dark', text: 'font-body-bold text-[13px] uppercase text-ink', icon: colors.ink },
  sky: { box: 'bg-sky-light', text: 'font-body-bold text-[13px] uppercase text-primary-deep', icon: colors.primaryDeep },
  pale: { box: 'bg-surface-low', text: 'font-body-bold text-[13px] uppercase text-primary', icon: colors.primary },
  soft: { box: 'bg-sky-soft', text: 'font-body-bold text-[13px] text-primary-ink', icon: colors.primary },
  muted: { box: 'bg-surface-mid', text: 'font-body-md text-[13px] text-ink', icon: colors.primary },
  mint: { box: 'bg-mint-soft', text: 'font-body-bold text-[13px] text-mint-deep', icon: colors.mintDeep },
  contoh: { box: 'bg-sun-chip', text: 'font-body-md text-[12px] text-sun-ink', icon: colors.sunInk },
};

export function Chip({ label, icon, tone = 'sun', className = '' }: Props) {
  const t = tones[tone];
  return (
    <View className={`flex-row items-center self-start gap-1.5 rounded-full px-3 py-1.5 ${t.box} ${className}`}>
      {icon ? <Ionicons name={icon} size={14} color={t.icon} /> : null}
      <Text className={t.text}>{label}</Text>
    </View>
  );
}
