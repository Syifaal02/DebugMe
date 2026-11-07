import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

// Bentuk api (viewBox 200 × 240): luar, tengah, inti.
const OUTER =
  'M100 6 C120 50 172 80 172 150 C172 204 138 234 100 234 C62 234 28 204 28 150 C28 112 50 90 60 66 C66 94 78 108 90 112 C80 72 86 38 100 6 Z';
const MIDDLE =
  'M100 66 C114 100 146 122 146 164 C146 200 124 220 100 220 C76 220 54 200 54 164 C54 140 68 124 76 110 C80 130 88 140 96 142 C92 114 92 90 100 66 Z';
const CORE =
  'M100 128 C110 150 128 164 128 186 C128 206 116 216 100 216 C84 216 72 206 72 186 C72 170 84 156 100 128 Z';

/** Satu lapis api yang berkobar: membesar-mengecil & miring dari pangkalnya (bawah). */
function Layer({
  d,
  from,
  to,
  size,
  speed,
  sway,
  id,
}: {
  d: string;
  from: string;
  to: string;
  size: number;
  speed: number;
  sway: number;
  id: string;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withRepeat(withTiming(1, { duration: speed, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(t);
  }, [t, speed]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { scaleY: 0.96 + 0.08 * t.value },
      { scaleX: 1.02 - 0.05 * t.value },
      { skewX: `${sway * (t.value - 0.5)}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: size, height: size * 1.2, transformOrigin: '50% 95%' },
        style,
      ]}
    >
      <Svg width={size} height={size * 1.2} viewBox="0 0 200 240">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Path d={d} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** Percikan api yang naik lalu memudar, berulang. */
function Spark({
  size,
  x,
  delay,
  p,
}: {
  size: number;
  x: number;
  delay: number;
  p: SharedValue<number>;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 0 }),
          ),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(t);
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: p.value * (t.value < 0.15 ? t.value / 0.15 : 1 - t.value),
    transform: [
      { translateY: -t.value * size * 0.55 },
      { translateX: Math.sin(t.value * 6) * 6 },
      { scale: 1 - 0.6 * t.value },
    ],
  }));
  const d = Math.max(4, size * 0.04);
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: size * x,
          top: size * 0.35,
          width: d,
          height: d,
          borderRadius: d,
          backgroundColor: '#FFB547',
        },
        style,
      ]}
    />
  );
}

/**
 * Api streak animasi: tiga lapis api bergradasi yang berkobar dengan tempo berbeda,
 * cahaya berdenyut di belakangnya, dan percikan yang naik. `dim` = api abu-abu (streak belum menyala).
 */
export function AnimatedFlame({ size = 200, dim = false }: { size?: number; dim?: boolean }) {
  const glow = useSharedValue(0);
  const on = useSharedValue(dim ? 0 : 1);
  useEffect(() => {
    glow.set(
      withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(glow);
  }, [glow]);
  useEffect(() => {
    on.set(withTiming(dim ? 0 : 1, { duration: 400 }));
  }, [dim, on]);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: (0.25 + 0.2 * glow.value) * on.value,
    transform: [{ scale: 0.9 + 0.12 * glow.value }],
  }));

  const c = dim
    ? { o: ['#C9C6D3', '#E2DFEA'], m: ['#D9D6E2', '#ECEAF2'], k: ['#F0EEF5', '#F7F6FA'] }
    : { o: ['#FF5E1A', '#FFA23A'], m: ['#FF9E2C', '#FFC857'], k: ['#FFE07A', '#FFF3B8'] };

  return (
    <View
      style={{ width: size, height: size * 1.2, alignItems: 'center', justifyContent: 'flex-end' }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: size * 0.02,
            width: size * 0.95,
            height: size * 0.95,
            borderRadius: size,
            backgroundColor: '#FFB547',
          },
          glowStyle,
        ]}
      />
      <Layer id="api-luar" d={OUTER} from={c.o[0]} to={c.o[1]} size={size} speed={900} sway={4} />
      <Layer
        id="api-tengah"
        d={MIDDLE}
        from={c.m[0]}
        to={c.m[1]}
        size={size}
        speed={650}
        sway={-6}
      />
      <Layer id="api-inti" d={CORE} from={c.k[0]} to={c.k[1]} size={size} speed={480} sway={8} />
      {[0.3, 0.55, 0.7, 0.42].map((x, i) => (
        <Spark key={i} size={size} x={x} delay={i * 330} p={on} />
      ))}
    </View>
  );
}
