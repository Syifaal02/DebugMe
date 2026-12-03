import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Eyelids } from '@/components/ui/Mascot';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

const STEPS: [number, string][] = [
  [0, 'Menyiapkan modul percabangan...'],
  [30, 'Memuat tantangan if & else...'],
  [60, 'Menyiapkan operator logika & nested if...'],
  [90, 'Membangunkan DebugBot...'],
  [100, 'Siap belajar!'],
];

/** Kalimat balon kata — berganti setiap maskot diketuk. */
const BUBBLES = [
  'Bersama Mudah Belajar Percabangan',
  'Halo! Aku DebugBot 🐱',
  'if (kamu_siap) { mulai(); }',
  'Ketuk "true" di bawah, deh!',
  'Ayo ketuk tombol kuning!',
];

// Ukuran frame Figma "Home Load" — semua posisi diskalakan dari sini.
const BASE_W = 390;
const BASE_H = 844;
const ease = Easing.inOut(Easing.ease);

// Timer pembatas durasi suara meow-swipe (maks 2 detik). Disimpan di tingkat modul
// (hanya ada satu Splash) agar handler gesture yang dibuat saat render tidak
// menyentuh ref — aturan lint react-hooks/refs melarangnya.
let swipeTimerId: ReturnType<typeof setTimeout> | null = null;
function clearSwipeTimer() {
  if (swipeTimerId) {
    clearTimeout(swipeTimerId);
    swipeTimerId = null;
  }
}
function startSwipeTimer(onDone: () => void, ms: number) {
  clearSwipeTimer();
  swipeTimerId = setTimeout(onDone, ms);
}

/**
 * Splash Screen / Home Load:
 * 1. Intro Gelap 1: DebugMe — "Kuasai logika coding lewat tantangan seru!" (Fade In -> Fade Out)
 * 2. Intro Gelap 2: "Made With Love & Dedication" (Fade In -> Fade Out)
 * 3. Layar Utama Maskot Kucing Interaktif -> Login / Home
 */
export default function Splash() {
  const status = useAuthStore((s) => s.status);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  // Tahap intro:
  // 0 = DebugMe + "Kuasai logika coding lewat tantangan seru!"
  // 1 = Jeda singkat saat fade-out slide 1
  // 2 = "Made With Love & Dedication"
  // 3 = Selesai intro -> masuk layar kucing
  const [introPhase, setIntroPhase] = useState<0 | 1 | 2 | 3>(0);

  const [value, setValue] = useState(0);
  const [bubble, setBubble] = useState(0);
  const [cond, setCond] = useState<boolean | null>(null); // null = belum diketuk → "{ if ? else }"

  // Dua audio player berbeda: ketuk (tap) dan geser (swipe) memakai expo-audio
  const tapPlayer = useAudioPlayer(require('../../assets/sounds/meow.mp3'));
  const swipePlayer = useAudioPlayer(require('../../assets/sounds/meow-swipe.mp3'));

  // Skala: ikut lebar layar, dibatasi tinggi (layar pendek) dan dibatasi maksimum (tablet/desktop).
  const s = Math.min(width / BASE_W, (height / BASE_H) * 1.1, 1.6);
  const sv = height / BASE_H;
  const top = Math.max(insets.top, 24 * sv);
  const bottom = Math.max(insets.bottom, 16);
  const cx = width / 2;

  const stopSwipeSound = useCallback(() => {
    clearSwipeTimer();
    try {
      swipePlayer.pause();
      swipePlayer.seekTo(0);
    } catch {
      // Abaikan jika player belum aktif
    }
  }, [swipePlayer]);

  const playTapSound = useCallback(() => {
    // Hentikan & timpa suara geser jika masih berbunyi (< 2 detik)
    stopSwipeSound();

    try {
      tapPlayer.seekTo(0);
      tapPlayer.play();
    } catch (err) {
      console.warn('Gagal memutar suara ketuk:', err);
    }
  }, [stopSwipeSound, tapPlayer]);

  const playSwipeSound = useCallback(() => {
    // Reset timer lama jika digeser berulang kali
    stopSwipeSound();

    try {
      swipePlayer.seekTo(0);
      swipePlayer.play();

      // Hentikan otomatis tepat setelah 2 detik (2000 ms)
      startSwipeTimer(stopSwipeSound, 2000);
    } catch (err) {
      console.warn('Gagal memutar suara geser:', err);
    }
  }, [stopSwipeSound, swipePlayer]);

  // Bersihkan timer saat komponen dilepas
  useEffect(() => clearSwipeTimer, []);

  // Timeline Intro Gelap:
  // 0ms     : Muncul "DebugMe" + "Kuasai logika coding lewat tantangan seru!"
  // 2200ms  : Fade out slide 1
  // 2700ms  : Muncul "Made With Love & Dedication"
  // 4700ms  : Masuk ke layar utama kucing
  useEffect(() => {
    const t1 = setTimeout(() => setIntroPhase(1), 2200);
    const t2 = setTimeout(() => setIntroPhase(2), 2700);
    const t3 = setTimeout(() => setIntroPhase(3), 4700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Progress palsu 0 → 100% mulai berjalan setelah intro selesai
  useEffect(() => {
    if (introPhase < 3) return;
    const timer = setInterval(() => {
      setValue((v) => Math.min(status === 'loading' ? 90 : 100, v + Math.ceil(Math.random() * 6)));
    }, 90);
    return () => clearInterval(timer);
  }, [status, introPhase]);

  const ready = status !== 'loading';
  const statusText = STEPS.filter(([at]) => value >= at).pop()![1];

  const start = () => {
    if (!ready) return;
    stopSwipeSound();
    router.replace(status === 'authenticated' ? '/(tabs)' : '/(auth)/login');
  };

  // ---------- animasi ----------
  const float = useSharedValue(0); // maskot melayang
  const bob = useSharedValue(0); // chip naik-turun
  const pulse = useSharedValue(0); // tombol "bernapas" saat siap
  const jump = useSharedValue(0); // lompatan saat maskot diketuk
  const wiggle = useSharedValue(0); // goyang saat diketuk
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const press = useSharedValue(1); // tombol mengecil saat ditekan
  const chipPop = useSharedValue(1);
  const fill = useSharedValue(0);

  useEffect(() => {
    float.set(withRepeat(withTiming(1, { duration: 2000, easing: ease }), -1, true));
    bob.set(withRepeat(withTiming(1, { duration: 1500, easing: ease }), -1, true));
  }, [float, bob]);

  useEffect(() => {
    if (ready && value >= 100)
      pulse.set(withRepeat(withTiming(1, { duration: 900, easing: ease }), -1, true));
  }, [ready, value, pulse]);

  useEffect(() => {
    fill.set(withTiming(value, { duration: 200 }));
  }, [value, fill]);

  const poke = () => {
    playTapSound();
    jump.set(
      withSequence(
        withTiming(-28 * s, { duration: 140 }),
        withSpring(0, { damping: 6, stiffness: 180 }),
      ),
    );
    wiggle.set(
      withSequence(
        withTiming(-6, { duration: 70 }),
        withTiming(6, { duration: 90 }),
        withTiming(-3, { duration: 80 }),
        withSpring(0),
      ),
    );
    setBubble((b) => (b + 1) % BUBBLES.length);
  };

  // Maskot: ketuk = lompat, suara ketuk & ganti kalimat; seret = suara geser (maks 2 detik), ikut jari lalu kembali memantul.
  const tap = Gesture.Tap().runOnJS(true).onEnd(poke);
  const pan = Gesture.Pan()
    .runOnJS(true)
    .onStart(() => {
      playSwipeSound();
    })
    .onChange((e) => {
      dragX.set(e.translationX * 0.35);
      dragY.set(e.translationY * 0.35);
    })
    .onEnd(() => {
      dragX.set(withSpring(0, { damping: 8 }));
      dragY.set(withSpring(0, { damping: 8 }));
    });
  const mascotGesture = Gesture.Exclusive(pan, tap);

  const toggleCond = () => {
    setCond((c) => !(c ?? true)); // tampilan awal "true", jadi ketukan pertama → false
    chipPop.set(withSequence(withTiming(1.2, { duration: 100 }), withSpring(1, { damping: 5 })));
  };

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: dragX.value },
      { translateY: -10 * s * float.value + jump.value + dragY.value },
      { rotate: `${5.38 - 1.18 * float.value + wiggle.value + dragX.value * 0.05}deg` },
    ],
  }));
  const bobUp = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * s * bob.value }] }));
  const bobDown = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 * s * (1 - bob.value) }, { scale: chipPop.value }],
  }));
  const ctaStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value * (1 + 0.025 * pulse.value) }],
  }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));

  // ---------- tata letak (semua dikali skala s) ----------
  const mascotSize = 670 * s;
  const fs = (n: number) => n * s; // ukuran font
  const codeLabel = cond === null ? '{ if ? else }' : cond ? '{ if ✓ else }' : '{ if else ✓ }';

  // FASE 1: Layar Intro Gelap (Slide 1 & Slide 2)
  if (introPhase < 3) {
    return (
      <Animated.View
        exiting={FadeOut.duration(500)}
        className="flex-1 items-center justify-center bg-[#0B1120] px-8"
      >
        {/* Slide 1: DebugMe + Tagline */}
        {introPhase === 0 && (
          <Animated.View
            entering={FadeInDown.duration(650)}
            exiting={FadeOut.duration(450)}
            className="items-center"
          >
            <Text
              className="text-white font-display"
              style={{
                fontSize: fs(56),
                lineHeight: fs(68),
                textShadowColor: 'rgba(56, 189, 248, 0.35)',
                textShadowOffset: { width: 0, height: 4 },
                textShadowRadius: 20,
              }}
            >
              Debug<Text className="text-sun">Me</Text>
            </Text>

            <View
              className="h-1 my-4 rounded-full w-14 bg-sun/80"
            />

            <Text
              className="text-center font-heading text-slate-200"
              style={{
                fontSize: fs(18),
                lineHeight: fs(26),
                maxWidth: 310 * s,
              }}
            >
              “Kuasai logika coding lewat tantangan seru!”
            </Text>
          </Animated.View>
        )}

        {/* Slide 2: Made With Love & Dedication */}
        {introPhase === 2 && (
          <Animated.View
            entering={FadeIn.duration(650)}
            exiting={FadeOut.duration(450)}
            className="items-center"
          >
            <Text
              className="tracking-wider text-center font-heading text-slate-300"
              style={{
                fontSize: fs(17),
                lineHeight: fs(26),
              }}
            >
              Made With{' '}
              <Text className="text-rose-400">Love</Text>
              {' & '}
              <Text className="text-sun">Dedication</Text>
            </Text>
          </Animated.View>
        )}
      </Animated.View>
    );
  }

  // FASE 2: Halaman Utama Kucing Interaktif ("Ketuk untuk Memulai")
  return (
    <Animated.View entering={FadeIn.duration(550)} className="flex-1 overflow-hidden bg-sky">
      {/* Maskot — area sentuh terpisah agar bisa diketuk & diseret */}
      <GestureDetector gesture={mascotGesture}>
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: mascotSize,
              height: mascotSize,
              left: cx - 355 * s,
              top: top + 140 * sv,
              transformOrigin: '51% 44%',
            },
            mascotStyle,
          ]}
        >
          <Animated.Image
            source={require('../../assets/images/mascot.png')}
            resizeMode="contain"
            accessibilityLabel="Maskot DebugMe, ketuk atau geser untuk mendengar suara kucing"
            style={{ width: '100%', height: '100%' }}
          />
          {/* gambar 'contain' (363×512) berada di tengah kotak persegi → kelopak mata mengikuti area gambar */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: (mascotSize - mascotSize * (363 / 512)) / 2,
            }}
          >
            <Eyelids width={mascotSize * (363 / 512)} height={mascotSize} />
          </View>
        </Animated.View>
      </GestureDetector>
      <SkyBackground solid={false} />

      {/* Judul — lebih lebar dari layar supaya "DebugMe" tidak terpotong */}
      <View
        pointerEvents="none"
        className="absolute items-center"
        style={{ left: -40, right: -40, top: top + 20 * sv }}
      >
        <Text
          className="text-white font-display"
          style={{
            fontSize: fs(96),
            lineHeight: fs(110),
            textShadowColor: colors.sky,
            textShadowOffset: { width: 0, height: 4 },
            textShadowRadius: 24,
          }}
        >
          Debug<Text className="text-sun">Me</Text>
        </Text>
      </View>

      {/* Balon kata */}
      <Pressable
        onPress={poke}
        className="absolute items-center justify-center border rounded-xl border-white/60 bg-white/40"
        style={{
          left: cx - 182 * s,
          top: top + 160 * sv,
          width: 212 * s,
          minHeight: 70 * s,
          paddingHorizontal: 12 * s,
          shadowColor: '#000',
          shadowOpacity: 0.15,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3,
        }}
      >
        <Text
          className="text-center font-heading text-sky-ink"
          style={{ fontSize: fs(15), lineHeight: fs(17) }}
        >
          {BUBBLES[bubble]}
        </Text>
        <View
          className="absolute left-0 w-0 h-0"
          style={{
            bottom: -12 * s,
            borderTopWidth: 12 * s,
            borderTopColor: 'rgba(255,255,255,0.4)',
            borderRightWidth: 16 * s,
            borderRightColor: 'transparent',
          }}
        />
      </Pressable>

      {/* Chip kode — isinya mengikuti nilai chip true/false */}
      <View
        pointerEvents="none"
        className="absolute"
        style={{ bottom: bottom + 190 * sv, left: cx + 18 * s }}
      >
        <Animated.View style={bobUp}>
          <View
            className="flex-row items-center rounded-xl bg-white/90"
            style={{ gap: 6 * s, paddingHorizontal: 12 * s, paddingVertical: 4 * s }}
          >
            <View className="rounded-full bg-[#E29100]" style={{ width: 8 * s, height: 8 * s }} />
            <Text className="font-mono text-night-soft" style={{ fontSize: fs(13) }}>
              {codeLabel}
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Chip true/false — ketuk untuk membalik kondisi */}
      <View className="absolute" style={{ bottom: bottom + 160 * sv, left: cx - 158 * s }}>
        <Animated.View style={bobDown}>
          <Pressable
            onPress={toggleCond}
            accessibilityRole="switch"
            accessibilityState={{ checked: cond ?? true }}
            className={`flex-row items-center rounded-full ${cond === false ? 'bg-danger-soft/90' : 'bg-lavender/70'}`}
            style={{ gap: 6 * s, paddingHorizontal: 12 * s, paddingVertical: 6 * s }}
          >
            <View
              className={`rounded-full ${cond === false ? 'bg-danger' : 'bg-leaf'}`}
              style={{ width: 8 * s, height: 8 * s }}
            />
            <Text
              className={`font-mono-bold ${cond === false ? 'text-danger' : 'text-leaf-dark'}`}
              style={{ fontSize: fs(13) }}
            >
              {cond === false ? 'false' : 'true'}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {/* CTA + indikator loading */}
      <View
        className="absolute items-center self-center"
        style={{ bottom: bottom + 36 * sv, width: Math.min(width - 40, 420), gap: 16 * sv }}
      >
        <Animated.View style={[{ width: '100%' }, ctaStyle]}>
          <Pressable
            onPress={start}
            onPressIn={() => press.set(withSpring(0.95))}
            onPressOut={() => press.set(withSpring(1))}
            disabled={!ready}
            className={`w-full flex-row items-center justify-center rounded-2xl px-6 ${ready ? 'bg-sun' : 'bg-sun/60'}`}
            style={{
              height: Math.max(52, 56 * s),
              gap: 12,
              shadowColor: '#000',
              shadowOpacity: 0.1,
              shadowRadius: 15,
              shadowOffset: { width: 0, height: 10 },
              elevation: 5,
            }}
          >
            <Text
              className="tracking-wide font-heading text-sky-ink"
              style={{ fontSize: Math.max(18, fs(20)) }}
            >
              Ketuk untuk Memulai
            </Text>
            <Ionicons name="arrow-forward" size={Math.max(18, fs(18))} color={colors.skyInk} />
          </Pressable>
        </Animated.View>

        <View
          className="w-[85%] gap-1.5 pt-1"
          accessibilityRole="progressbar"
          accessibilityLabel="Memuat DebugMe"
          accessibilityValue={{ min: 0, max: 100, now: value }}
        >
          <View className="h-1.5 overflow-hidden rounded-full bg-lavender">
            <Animated.View
              style={[
                { height: '100%', borderRadius: 999, backgroundColor: colors.sun },
                fillStyle,
              ]}
            />
          </View>
          <View className="flex-row items-center justify-between px-0.5">
            <View className="flex-row items-center gap-1">
              <View className="h-1.5 w-1.5 rounded-full bg-sun" />
              <Text className="font-body text-night" style={{ fontSize: Math.max(12, fs(13)) }}>
                {statusText}
              </Text>
            </View>
            <Text className="font-mono-bold text-night" style={{ fontSize: Math.max(12, fs(13)) }}>
              {value}%
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}