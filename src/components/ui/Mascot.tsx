import { useEffect } from 'react';
import { Image, Pressable, View, type ImageStyle, type StyleProp } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/**
 * Maskot kucing DebugMe yang hidup: bernapas & melayang, berkedip, dan bereaksi sesuai `mood`.
 * - idle  : melayang pelan + bergoyang
 * - happy : melompat 2x lalu kembali idle (jawaban benar)
 * - cheer : terus melompat gembira (pelajaran selesai)
 * - sad   : menggeleng lalu lesu (jawaban salah / heart habis)
 * Ketuk maskot → melompat & bergoyang. `still` = gambar diam (tanpa animasi).
 * PIC: Front End 1.
 */
export type MascotMood = 'idle' | 'happy' | 'cheer' | 'sad';

const FULL = require('../../../assets/images/mascot.png');
const HEAD = require('../../../assets/images/mascot-head.png');
const FUR = '#FFE7A9';
const LASH = '#5B383E';

// Posisi mata di gambar (pecahan lebar/tinggi gambar). Gambar kepala = 292 baris teratas, digeser 35px ke bawah.
const EYES = {
  full: { top: 140 / 512, h: 80 / 512, left: [58 / 363, 209 / 363], w: 98 / 363 },
  head: { top: 175 / 363, h: 80 / 363, left: [58 / 363, 209 / 363], w: 98 / 363 },
};

/** Kelopak mata berwarna bulu yang turun sesaat (berkedip) setiap beberapa detik. */
export function Eyelids({
  width,
  height,
  variant = 'full',
}: {
  width: number;
  height: number;
  variant?: 'full' | 'head';
}) {
  const blink = useSharedValue(0);
  useEffect(() => {
    blink.set(
      withRepeat(
        withSequence(
          withDelay(2600 + Math.random() * 1600, withTiming(1, { duration: 80 })),
          withTiming(0, { duration: 120 }),
          withDelay(180, withTiming(Math.random() < 0.3 ? 1 : 0, { duration: 70 })), // kadang kedip dua kali
          withTiming(0, { duration: 110 }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(blink);
  }, [blink]);
  const lid = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.value }] }));
  const e = EYES[variant];
  return (
    <>
      {e.left.map((l, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: l * width,
              top: e.top * height,
              width: e.w * width,
              height: e.h * height,
              backgroundColor: FUR,
              borderBottomWidth: Math.max(2, width * 0.012),
              borderColor: LASH,
              borderBottomLeftRadius: width,
              borderBottomRightRadius: width,
              transformOrigin: 'top',
            },
            lid,
          ]}
        />
      ))}
    </>
  );
}

function useMascotMotion(mood: MascotMood) {
  const float = useSharedValue(0);
  const hop = useSharedValue(0);
  const squash = useSharedValue(0);
  const tilt = useSharedValue(0);

  useEffect(() => {
    float.set(
      withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(float);
  }, [float]);

  useEffect(() => {
    const jump = (h: number) =>
      withSequence(
        withTiming(-h, { duration: 220, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }),
      );
    const land = withSequence(
      withDelay(400, withTiming(1, { duration: 70 })),
      withSpring(0, { damping: 6 }),
    );
    if (mood === 'happy') {
      hop.set(withSequence(jump(18), jump(12)));
      squash.set(
        withSequence(
          land,
          withDelay(330, withTiming(1, { duration: 70 })),
          withSpring(0, { damping: 6 }),
        ),
      );
      tilt.set(
        withSequence(
          withTiming(-6, { duration: 200 }),
          withTiming(6, { duration: 300 }),
          withSpring(0),
        ),
      );
    } else if (mood === 'cheer') {
      hop.set(
        withRepeat(withSequence(jump(22), withDelay(700, withTiming(0, { duration: 1 }))), -1),
      );
      squash.set(
        withRepeat(withSequence(land, withDelay(700, withTiming(0, { duration: 1 }))), -1),
      );
      tilt.set(
        withRepeat(
          withSequence(withTiming(-5, { duration: 560 }), withTiming(5, { duration: 560 })),
          -1,
          true,
        ),
      );
    } else if (mood === 'sad') {
      tilt.set(
        withSequence(
          withTiming(-9, { duration: 90 }),
          withTiming(9, { duration: 110 }),
          withTiming(-7, { duration: 100 }),
          withTiming(6, { duration: 100 }),
          withTiming(-4, { duration: 300 }),
        ),
      );
      hop.set(withDelay(500, withTiming(4, { duration: 400 }))); // lesu, sedikit turun
      squash.set(withTiming(0));
    } else {
      hop.set(withSpring(0));
      squash.set(withTiming(0));
      tilt.set(
        withRepeat(withTiming(2.5, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
    }
    return () => {
      cancelAnimation(hop);
      cancelAnimation(squash);
      cancelAnimation(tilt);
    };
  }, [mood, hop, squash, tilt]);

  const poke = () => {
    hop.set(
      withSequence(
        withTiming(-24, { duration: 160 }),
        withSpring(0, { damping: 5, stiffness: 160 }),
      ),
    );
    squash.set(
      withSequence(withDelay(160, withTiming(1, { duration: 60 })), withSpring(0, { damping: 5 })),
    );
    tilt.set(
      withSequence(
        withTiming(-8, { duration: 80 }),
        withTiming(8, { duration: 100 }),
        withSpring(mood === 'sad' ? -4 : 0),
      ),
    );
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.value + (mood === 'sad' ? 0 : -5 * float.value) },
      { rotate: `${tilt.value}deg` },
      { scaleX: 1 + 0.08 * squash.value + 0.012 * float.value },
      { scaleY: 1 - 0.1 * squash.value - 0.012 * float.value },
    ],
  }));
  // bayangan mengecil saat maskot naik
  const shadow = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 - 0.12 * float.value + hop.value / 120 }],
    opacity: 0.9 + hop.value / 100,
  }));
  return { style, shadow, poke };
}

interface Props {
  size?: number;
  mood?: MascotMood;
  still?: boolean;
  /** Tampilkan bayangan elips di bawah kaki. */
  shadow?: boolean;
  style?: StyleProp<ImageStyle>;
}

/** Maskot kucing DebugMe (badan penuh). Ganti/ tambah pose di assets/images/ (PIC: Front End 1). */
export function Mascot({ size = 160, mood = 'idle', still, shadow, style }: Props) {
  const w = size * 0.71;
  const m = useMascotMotion(mood);
  if (still)
    return <Image source={FULL} style={[{ width: w, height: size }, style]} resizeMode="contain" />;
  return (
    <Pressable
      onPress={m.poke}
      accessibilityLabel="Maskot DebugMe"
      style={{ alignItems: 'center' }}
    >
      {shadow ? (
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: -size * 0.04,
              width: w * 1.1,
              height: size * 0.12,
              borderRadius: 999,
              backgroundColor: '#E6F1FF',
            },
            m.shadow,
          ]}
        />
      ) : null}
      <Animated.View style={[{ width: w, height: size, transformOrigin: '50% 100%' }, m.style]}>
        <Image source={FULL} style={[{ width: w, height: size }, style]} resizeMode="contain" />
        <Eyelids width={w} height={size} />
      </Animated.View>
    </Pressable>
  );
}

/** Kepala maskot saja (Contoh Nyata, feedback, logo). `boxClassName` = latar kotak/lingkaran opsional. */
export function MascotHead({
  size = 48,
  boxClassName,
  mood = 'idle',
}: {
  size?: number;
  boxClassName?: string;
  mood?: MascotMood;
}) {
  const m = useMascotMotion(mood);
  const head = (
    <Pressable onPress={m.poke} accessibilityLabel="Maskot DebugMe">
      <Animated.View style={[{ width: size, height: size, transformOrigin: '50% 85%' }, m.style]}>
        <Image source={HEAD} style={{ width: size, height: size }} resizeMode="contain" />
        <Eyelids width={size} height={size} variant="head" />
      </Animated.View>
    </Pressable>
  );
  if (!boxClassName) return head;
  return (
    <View className={`items-center justify-center overflow-hidden ${boxClassName}`}>{head}</View>
  );
}
