import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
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
  /** 'sm' = lebih ringkas, untuk dua tombol berdampingan. */
  size?: 'md' | 'sm';
}

// Tombol 3D ala Duolingo: "muka" tombol duduk di atas "tepi" berwarna lebih gelap setebal `depth`.
// Ditekan → muka turun menutup tepi (terasa ditekan). Hover → sedikit membesar.
// primary = kuning ("MASUK", "LANJUTKAN"); secondary = "Masuk Sebagai Siswa Tamu";
// outline = putih bergaris ("LIHAT MATERI"); ghost = teks saja ("Lihat Silabus Lengkap").
const styles: Record<
  Variant,
  { face: string; edge: string; depth: number; text: string; iconColor: string; minH: number }
> = {
  primary: {
    face: 'bg-sun',
    edge: 'bg-sun-dark',
    depth: 5,
    text: 'font-body-bold text-lg text-ink',
    iconColor: colors.ink,
    minH: 54,
  },
  secondary: {
    face: 'bg-surface-low',
    edge: 'bg-surface-high',
    depth: 3,
    text: 'font-body-md text-base text-ink',
    iconColor: colors.primary,
    minH: 52,
  },
  outline: {
    face: 'bg-white border-2 border-surface-high',
    edge: 'bg-surface-high',
    depth: 5,
    text: 'font-body-bold text-base text-primary',
    iconColor: colors.primary,
    minH: 54,
  },
  ghost: {
    face: 'bg-transparent',
    edge: 'bg-transparent',
    depth: 0,
    text: 'font-body-bold text-sm text-ink-muted',
    iconColor: colors.inkMuted,
    minH: 44,
  },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  iconRight,
  className = '',
  size = 'md',
}: Props) {
  const sm = size === 'sm';
  const s = styles[variant];
  const off = disabled && variant !== 'ghost';
  const depth = off ? 0 : s.depth;
  const iconColor = off ? colors.inkMuted : s.iconColor;
  const baseText = off ? 'font-body-bold text-lg text-ink-muted' : s.text;
  const textClass = sm ? baseText.replace(/text-(lg|base|sm)/, 'text-[15px]') : baseText;

  const press = useSharedValue(0);
  const hover = useSharedValue(0);
  const lift = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.02 * hover.value - (depth ? 0 : 0.04 * press.value) }],
  }));
  const sink = useAnimatedStyle(() => ({ transform: [{ translateY: depth * press.value }] }));
  const spring = { damping: 14, stiffness: 400 };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      onPressIn={() => press.set(withSpring(1, spring))}
      onPressOut={() => press.set(withSpring(0, spring))}
      onHoverIn={() => hover.set(withSpring(1, spring))}
      onHoverOut={() => hover.set(withSpring(0, spring))}
      className={className}
      accessibilityRole="button"
    >
      <Animated.View style={lift}>
        {/* tepi bawah 3D: digeser setebal `depth` agar saat muka turun, tidak ada tepi yang terlihat di atas */}
        <View style={{ paddingBottom: depth }}>
          <View
            className={`absolute inset-x-0 bottom-0 rounded-2xl ${off ? 'bg-surface-high' : s.edge}`}
            style={{ top: depth }}
          />
          <Animated.View style={sink}>
            <View
              className={`flex-row items-center justify-center rounded-2xl py-3 ${sm ? 'gap-1.5 px-2' : 'gap-2.5 px-6'} ${off ? 'bg-surface-high' : s.face}`}
              style={{ minHeight: s.minH }}
            >
              {loading ? (
                <ActivityIndicator color={s.iconColor} />
              ) : (
                <>
                  {icon ? <Ionicons name={icon} size={sm ? 18 : 20} color={iconColor} /> : null}
                  <Text className={textClass} numberOfLines={1}>
                    {title}
                  </Text>
                  {iconRight ? (
                    <Ionicons name={iconRight} size={sm ? 18 : 20} color={iconColor} />
                  ) : null}
                </>
              )}
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </Pressable>
  );
}
