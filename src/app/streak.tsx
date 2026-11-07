import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AnimatedFlame } from '@/components/ui/AnimatedFlame';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { STREAK_CHALLENGE_DAYS, STREAK_CHALLENGE_XP } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useEntrance } from '@/hooks/useEntrance';
import { daysBetween, todayKey } from '@/lib/date';
import { effectiveStreak } from '@/services/gamificationRules';
import { useProgressStore } from '@/stores/progressStore';

const DAYS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']; // Minggu..Sabtu
const NUM_H = 56; // tinggi satu angka pada lencana

/**
 * Layar streak ala Duolingo — muncul saat pelajaran PERTAMA hari ini selesai.
 * Elemen muncul bertahap: api meletup → angka bergulir dari streak lama ke baru → judul → kalender → tantangan → tombol.
 */
export default function Streak() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const progress = useProgressStore();
  const streak = Math.max(1, effectiveStreak(progress));
  const prev = Math.min(Math.max(0, Number(from ?? streak - 1) || 0), streak - 1);

  // ---- kalender minggu ini: hari yang termasuk rentang streak (berakhir di streakDate) ----
  const now = new Date();
  const todayIdx = now.getDay();
  const end = progress.streakDate ?? todayKey();
  const weekDates = DAYS.map((_, i) =>
    todayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i - todayIdx)),
  );
  const isOn = (d: string) => {
    const back = daysBetween(d, end);
    return back >= 0 && back < streak;
  };
  const day = Math.min(streak, STREAK_CHALLENGE_DAYS);
  const goalIdx = day < STREAK_CHALLENGE_DAYS ? todayIdx + (STREAK_CHALLENGE_DAYS - day) : -1; // hari target (bintang)

  // ---- koreografi animasi ----
  const flamePop = useSharedValue(0);
  const flameBurst = useSharedValue(0);
  const roll = useSharedValue(0);
  const badgePop = useSharedValue(0);
  const fill = useSharedValue(Math.min(prev, STREAK_CHALLENGE_DAYS) / STREAK_CHALLENGE_DAYS);

  useEffect(() => {
    flamePop.set(withSpring(1, { damping: 9, stiffness: 120 }));
    badgePop.set(withDelay(450, withSpring(1, { damping: 8, stiffness: 180 })));
    roll.set(
      withDelay(950, withTiming(1, { duration: 380, easing: Easing.out(Easing.back(1.6)) })),
    );
    flameBurst.set(
      withDelay(950, withSequence(withTiming(1, { duration: 160 }), withSpring(0, { damping: 5 }))),
    );
    fill.set(
      withDelay(
        1950,
        withTiming(day / STREAK_CHALLENGE_DAYS, {
          duration: 700,
          easing: Easing.out(Easing.cubic),
        }),
      ),
    );
  }, [flamePop, badgePop, roll, flameBurst, fill, day]);

  const flameStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, flamePop.value * 2),
    transform: [
      { scale: flamePop.value * (1 + 0.12 * flameBurst.value) },
      { rotate: `${(1 - flamePop.value) * -14}deg` },
    ],
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgePop.value * (1 + 0.15 * flameBurst.value) }],
  }));
  const rollStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -NUM_H * roll.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  const titleIn = useEntrance(1150);
  const subIn = useEntrance(1250);
  const weekIn = useEntrance(1400, { from: 40 });
  const challengeIn = useEntrance(1750, { from: 40 });
  const buttonIn = useEntrance(2100, { from: 30 });

  const title = streak === 1 ? 'Tantangan diterima!' : `${streak} hari beruntun!`;
  const subtitle =
    streak === 1
      ? 'Bangun kebiasaan belajar dengan menjaga runtutanmu.'
      : 'Mantap! Selesaikan satu pelajaran besok supaya apimu tetap menyala.';

  return (
    <Screen
      footer={
        <Animated.View style={buttonIn}>
          <Button
            title="LANJUTKAN"
            iconRight="arrow-forward"
            onPress={() => router.dismissTo('/(tabs)')}
          />
        </Animated.View>
      }
    >
      <View className="flex-1 items-center justify-center">
        <View className="items-center">
          <Animated.View style={flameStyle}>
            <AnimatedFlame size={190} />
          </Animated.View>
          {/* lencana angka: streak lama bergulir ke streak baru */}
          <Animated.View style={[{ position: 'absolute', bottom: -6 }, badgeStyle]}>
            <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-ink">
              <View style={{ height: NUM_H, overflow: 'hidden' }}>
                <Animated.View style={rollStyle}>
                  {[prev, streak].map((n, i) => (
                    <Text
                      key={i}
                      className="text-center font-body-xb text-4xl text-white"
                      style={{ height: NUM_H, lineHeight: NUM_H }}
                    >
                      {n}
                    </Text>
                  ))}
                </Animated.View>
              </View>
            </View>
          </Animated.View>
        </View>

        <Animated.View style={titleIn}>
          <Text className="mt-9 text-center font-body-xb text-[28px] text-ink">{title}</Text>
        </Animated.View>
        <Animated.View style={subIn}>
          <Text className="mt-1 px-6 text-center font-body-md text-base text-ink-soft">
            {subtitle}
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={weekIn}>
        <View className="mb-3 rounded-3xl border-2 border-surface-high bg-white px-3 py-4">
          <View className="flex-row justify-between">
            {DAYS.map((d, i) => (
              <DayDot
                key={i}
                label={d}
                on={isOn(weekDates[i])}
                today={i === todayIdx}
                goal={i === goalIdx}
                delay={1500 + i * 70}
              />
            ))}
          </View>
        </View>
      </Animated.View>

      <Animated.View style={challengeIn}>
        <View className="mb-2 flex-row items-center gap-4 rounded-3xl border-2 border-surface-high bg-white p-4">
          <View className="h-12 w-12 items-center justify-center">
            <AnimatedFlame size={38} />
            <View className="absolute -bottom-1 -right-2 h-7 w-7 items-center justify-center rounded-full border-2 border-sun-dark bg-sun">
              <Ionicons name="star" size={12} color={colors.ink} />
            </View>
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between">
              <Text className="font-body-bold text-lg text-ink">
                Tantangan {STREAK_CHALLENGE_DAYS} Hari
              </Text>
              <Text className="font-body-bold text-sm text-sun-deep">
                + {STREAK_CHALLENGE_XP} XP
              </Text>
            </View>
            <Text className="font-body-bold text-xs text-ink-soft">
              HARI {day} DARI {STREAK_CHALLENGE_DAYS}
            </Text>
            <View className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-high">
              <Animated.View
                style={[
                  { height: '100%', borderRadius: 999, backgroundColor: colors.primary },
                  fillStyle,
                ]}
              />
            </View>
          </View>
        </View>
      </Animated.View>
    </Screen>
  );
}

/** Satu hari di kalender. Hari ini "meletup" terakhir dengan centang. */
function DayDot({
  label,
  on,
  today,
  goal,
  delay,
}: {
  label: string;
  on: boolean;
  today: boolean;
  goal: boolean;
  delay: number;
}) {
  const s = useSharedValue(0);
  useEffect(() => {
    s.set(
      withDelay(
        today ? delay + 450 : delay,
        withSpring(1, { damping: today ? 6 : 12, stiffness: 200 }),
      ),
    );
  }, [s, delay, today]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <View className="items-center gap-2">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-high">
        <Animated.View style={[{ position: 'absolute' }, pop]}>
          <View
            className={`h-10 w-10 items-center justify-center rounded-full ${
              on ? 'bg-primary' : goal ? 'border-2 border-sun-dark bg-sun-pale' : 'bg-surface-high'
            }`}
          >
            {on ? <Ionicons name="checkmark" size={20} color="#FFFFFF" /> : null}
            {goal ? <Ionicons name="star-outline" size={16} color={colors.sunInk} /> : null}
          </View>
        </Animated.View>
      </View>
      <Text
        className={`text-[13px] ${today ? 'font-body-bold text-primary' : 'font-body-md text-ink-muted'}`}
      >
        {label}
      </Text>
    </View>
  );
}
