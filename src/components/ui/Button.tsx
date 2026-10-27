import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { colors } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  className?: string;
}

// primary = tombol kuning bertepi tebal ("MASUK", "LANJUTKAN"); secondary = "Masuk Sebagai Siswa Tamu"; ghost = "Lihat Silabus Lengkap".
const styles: Record<Variant, { box: string; text: string; iconColor: string }> = {
  primary: { box: 'min-h-[58px] bg-sun border-b-[5px] border-sun-dark', text: 'font-body-bold text-lg text-ink', iconColor: colors.ink },
  secondary: { box: 'min-h-[54px] bg-surface-low border-b-[3px] border-surface-high', text: 'font-body-md text-base text-ink', iconColor: colors.primary },
  ghost: { box: 'min-h-[44px] bg-transparent', text: 'font-body-bold text-sm text-ink-muted', iconColor: colors.inkMuted },
};

export function Button({ title, onPress, variant = 'primary', disabled, loading, icon, iconRight, className = '' }: Props) {
  const s = styles[variant];
  const off = disabled && variant !== 'ghost';
  const iconColor = off ? colors.inkMuted : s.iconColor;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center gap-2.5 rounded-2xl px-6 py-3 active:translate-y-0.5 active:opacity-90 ${
        off ? 'min-h-[58px] bg-surface-high' : s.box
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={s.iconColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={iconColor} /> : null}
          <Text className={off ? 'font-body-bold text-lg text-ink-muted' : s.text}>{title}</Text>
          {iconRight ? <Ionicons name={iconRight} size={20} color={iconColor} /> : null}
        </>
      )}
    </Pressable>
  );
}
