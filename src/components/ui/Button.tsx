import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { colors } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';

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

// primary = tombol kuning "Ketuk untuk Memulai" (Figma Home Load). ghost dibiarkan seperti semula (dipakai Profil).
const styles: Record<Variant, { box: string; text: string; iconColor: string }> = {
  primary: { box: 'bg-sun', text: 'font-heading text-lg text-sky-ink', iconColor: colors.skyInk },
  secondary: { box: 'bg-white/70 border border-white', text: 'font-heading text-base text-night', iconColor: colors.night },
  outline: { box: 'bg-transparent border-2 border-white', text: 'font-heading text-base text-white', iconColor: '#FFFFFF' },
  ghost: { box: 'bg-transparent', text: 'text-base text-brand-dark font-semibold', iconColor: colors.brandDark },
};

const lift = { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 4 };

export function Button({ title, onPress, variant = 'primary', disabled, loading, icon, iconRight, className = '' }: Props) {
  const s = styles[variant];
  const iconColor = disabled ? colors.inkMuted : s.iconColor;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={variant === 'primary' && !disabled ? lift : undefined}
      className={`min-h-[56px] flex-row items-center justify-center gap-3 rounded-2xl px-6 py-3.5 active:opacity-80 ${
        disabled ? 'bg-white/40' : s.box
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={s.iconColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={iconColor} /> : null}
          <Text className={`tracking-wide ${disabled ? 'font-heading text-lg text-night/40' : s.text}`}>{title}</Text>
          {iconRight ? <Ionicons name={iconRight} size={18} color={iconColor} /> : null}
        </>
      )}
    </Pressable>
  );
}
