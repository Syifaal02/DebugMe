import { useEffect } from 'react';
import { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

interface Options {
  /** Jarak geser awal (px). Positif = muncul dari bawah. */
  from?: number;
  /** Skala awal (mis. 0.4 untuk efek "pop"). */
  scale?: number;
}

/**
 * Animasi muncul bertahap (fade + geser + skala) setelah `delay` ms.
 * Dipakai untuk transisi ala Duolingo: elemen layar muncul satu per satu, tidak sekaligus.
 * Catatan: pasang hasilnya di `style` Animated.View (className tidak terbaca di Animated.View).
 */
export function useEntrance(delay: number, { from = 24, scale = 1 }: Options = {}) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(delay, withSpring(1, { damping: 14, stiffness: 140 })));
  }, [delay, p]);
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, p.value * 1.4),
    transform: [{ translateY: (1 - p.value) * from }, { scale: scale + (1 - scale) * p.value }],
  }));
}
