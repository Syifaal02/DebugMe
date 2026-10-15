import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

const STEPS: [number, string][] = [
  [0, 'Menyiapkan modul percabangan...'],
  [30, 'Memuat tantangan if & else...'],
  [60, 'Menyiapkan modul Switch-Case...'],
  [90, 'Membangunkan DebugBot...'],
  [100, 'Siap belajar!'],
];

const ease = Easing.inOut(Easing.ease);

/** Splash Screen / Home Load (frame Figma 390 × 766). Lalu: sudah punya akun? → Home : Login. */
export default function Splash() {
  const status = useAuthStore((s) => s.status);
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState(0);

  // Progress palsu 0 → 100%, ditahan di 90% sampai status auth selesai dimuat.
  useEffect(() => {
    const timer = setInterval(() => {
      setValue((v) => {
        const cap = status === 'loading' ? 90 : 100;
        return Math.min(cap, v + Math.ceil(Math.random() * 6));
      });
    }, 90);
    return () => clearInterval(timer);
  }, [status]);

  const ready = status !== 'loading';
  const statusText = STEPS.filter(([at]) => value >= at).pop()![1];

  const start = () => {
    if (!ready) return;
    router.replace(status === 'authenticated' ? '/(tabs)' : '/(auth)/login');
  };

  // Maskot melayang (4 detik) & chip naik-turun (3 detik)
  const float = useSharedValue(0);
  const bob = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(withTiming(1, { duration: 2000, easing: ease }), -1, true);
    bob.value = withRepeat(withTiming(1, { duration: 1500, easing: ease }), -1, true);
  }, [float, bob]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -10 * float.value }, { rotate: `${5.38 - 1.18 * float.value}deg` }],
  }));
  const bobUp = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * bob.value }] }));
  const bobDown = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * (1 - bob.value) }] }));

  // Jarak status bar (di web/emulator tanpa notch tetap diberi ruang seperti mockup HP).
  const top = Math.max(insets.top, 44);

  return (
    <View className="flex-1 bg-sky">
      <View className="w-full max-w-[390px] flex-1 self-center overflow-hidden">
        <Animated.Image
          source={require('../../assets/images/mascot.png')}
          resizeMode="contain"
          accessibilityLabel="Maskot DebugMe"
          style={[{ position: 'absolute', width: 670, height: 670, left: -160, top: top + 140, transformOrigin: '51% 44%' }, mascotStyle]}
        />
        <SkyBackground solid={false} />

        {/* Lebih lebar dari layar supaya "DebugMe" tidak terpotong jadi "Debug..." */}
        <View className="absolute -left-10 -right-10 items-center" style={{ top: top + 30 }}>
          <Text
            className="font-display text-[96px] leading-[110px] text-white"
            style={{ textShadowColor: colors.sky, textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 24 }}
          >
            Debug<Text className="text-sun">Me</Text>
          </Text>
        </View>

        {/* Balon kata */}
        <View
          className="absolute left-[13px] h-[70px] w-[212px] items-center justify-center rounded-xl border border-white/60 bg-white/40"
          style={{ top: top + 167, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}
        >
          <Text className="px-3 text-center font-heading text-[15px] leading-[16px] text-sky-ink">Bersama Mudah Belajar Percabangan</Text>
          <View
            className="absolute -bottom-[12px] left-0 h-0 w-0"
            style={{ borderTopWidth: 12, borderTopColor: 'rgba(255,255,255,0.4)', borderRightWidth: 16, borderRightColor: 'transparent' }}
          />
        </View>

        {/* className tidak terbaca di Animated.View, jadi posisi diatur oleh View biasa di luarnya */}
        <View className="absolute bottom-[205px] left-[213px]">
          <Animated.View style={bobUp}>
            <View className="flex-row items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1">
              <View className="h-2 w-2 rounded-full bg-[#E29100]" />
              <Text className="font-mono text-[13px] text-night-soft">{'{ if ? else }'}</Text>
            </View>
          </Animated.View>
        </View>
        <View className="absolute bottom-[175px] left-[37px]">
          <Animated.View style={bobDown}>
            <View className="flex-row items-center gap-1.5 rounded-full bg-lavender/70 px-3 py-1.5">
              <View className="h-2 w-2 rounded-full bg-leaf" />
              <Text className="font-mono-bold text-[13px] text-leaf-dark">true</Text>
            </View>
          </Animated.View>
        </View>

        {/* CTA + indikator loading */}
        <View className="absolute bottom-[52px] left-5 right-5 items-center gap-4 pt-1.5">
          <Pressable
            onPress={start}
            disabled={!ready}
            className="h-14 w-full max-w-[384px] flex-row items-center justify-center gap-3 rounded-2xl bg-sun px-6 active:opacity-90"
            style={{ shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 15, shadowOffset: { width: 0, height: 10 }, elevation: 5 }}
          >
            <Text className="font-heading text-xl tracking-wide text-sky-ink">Ketuk untuk Memulai</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.skyInk} />
          </Pressable>

          <View
            className="w-full max-w-[320px] gap-1.5 pt-1"
            accessibilityRole="progressbar"
            accessibilityLabel="Memuat DebugMe"
            accessibilityValue={{ min: 0, max: 100, now: value }}
          >
            <View className="h-1.5 overflow-hidden rounded-full bg-lavender">
              <View className="h-full rounded-full bg-sun" style={{ width: `${value}%` }} />
            </View>
            <View className="flex-row items-center justify-between px-0.5">
              <View className="flex-row items-center gap-1">
                <View className="h-1.5 w-1.5 rounded-full bg-sun" />
                <Text className="font-body text-[13px] text-night">{statusText}</Text>
              </View>
              <Text className="font-mono-bold text-[13px] text-night">{value}%</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
