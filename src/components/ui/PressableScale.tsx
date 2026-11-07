import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface Props extends Omit<PressableProps, 'children' | 'style'> {
  children: ReactNode;
  className?: string;
  /** Skala saat kursor di atas (web/tablet). */
  hoverScale?: number;
  /** Skala saat ditekan. */
  pressScale?: number;
  /** Goyang kiri-kanan saat ditekan (mis. level terkunci). */
  shake?: boolean;
  innerStyle?: StyleProp<ViewStyle>;
}

/**
 * Pressable yang "hidup": sedikit membesar saat di-hover, mengecil saat ditekan, memantul saat dilepas.
 * Struktur: Pressable (layout/className) → Animated.View (transform) → children.
 */
export function PressableScale({
  children,
  className,
  hoverScale = 1.03,
  pressScale = 0.96,
  shake,
  innerStyle,
  onPress,
  ...rest
}: Props) {
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { scale: scale.value }],
  }));
  const spring = { damping: 12, stiffness: 260 };

  return (
    <Pressable
      className={className}
      onHoverIn={() => scale.set(withSpring(hoverScale, spring))}
      onHoverOut={() => scale.set(withSpring(1, spring))}
      onPressIn={() => scale.set(withSpring(pressScale, spring))}
      onPressOut={() => scale.set(withSpring(1, { damping: 6, stiffness: 220 }))}
      onPress={(e) => {
        if (shake)
          x.set(
            withSequence(
              withTiming(-7, { duration: 50 }),
              withTiming(7, { duration: 60 }),
              withTiming(-5, { duration: 60 }),
              withTiming(0, { duration: 50 }),
            ),
          );
        onPress?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[style, innerStyle]}>{children}</Animated.View>
    </Pressable>
  );
}
