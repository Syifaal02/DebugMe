import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Chip } from '@/components/ui/Chip';
import { colors } from '@/constants/theme';

export type NodeState = 'locked' | 'active' | 'completed';

interface Props {
  index: number;
  title: string;
  challengeCount: number;
  state: NodeState;
  onPress: () => void;
}

/** Tinggi tiap baris peta & posisi tengah lingkaran — dipakai juga untuk menggambar jalur putus-putus di Home. */
export const NODE_ROW_HEIGHT = 210;
export const NODE_CENTER_Y = 100;
export const OFFSETS = [0, 56, -56, 24, -48, 52, 0];

const DEPTH = 6; // tebal tepi 3D tombol node
const SIZE = 80;

/**
 * Satu titik di peta learning path (zig-zag seperti Duolingo).
 * - Hover: membesar. Tekan: muka tombol turun menutup tepi 3D.
 * - Aktif: cincin berdenyut + chip "MULAI" memantul.
 * - Terkunci: bergetar saat diketuk (tidak membuka apa-apa).
 */
export function LevelNode({ index, title, challengeCount, state, onPress }: Props) {
  const offset = OFFSETS[index % OFFSETS.length];
  const locked = state === 'locked';
  const active = state === 'active';

  const press = useSharedValue(0);
  const hover = useSharedValue(0);
  const shake = useSharedValue(0);
  const pulse = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (!active) return;
    pulse.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1));
    bob.set(
      withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => {
      cancelAnimation(pulse);
      cancelAnimation(bob);
    };
  }, [active, pulse, bob]);

  const spring = { damping: 14, stiffness: 380 };
  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }, { scale: 1 + 0.07 * hover.value }],
  }));
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: DEPTH * press.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - pulse.value),
    transform: [{ scale: 1 + 0.45 * pulse.value }],
  }));
  const chipStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * bob.value }] }));

  const handlePress = () => {
    if (locked) {
      shake.set(
        withSequence(
          withTiming(-8, { duration: 50 }),
          withTiming(8, { duration: 60 }),
          withTiming(-6, { duration: 60 }),
          withTiming(4, { duration: 50 }),
          withTiming(0, { duration: 50 }),
        ),
      );
      return;
    }
    onPress();
  };

  const face = active
    ? 'bg-sky-light'
    : state === 'completed'
      ? 'bg-mint-bright'
      : 'bg-surface-high';
  const edge = active ? 'bg-primary' : state === 'completed' ? 'bg-mint' : 'bg-surface-edge';
  const icon = active ? 'play' : state === 'completed' ? 'checkmark' : 'lock-closed';
  const iconColor = active
    ? colors.primaryDeep
    : state === 'completed'
      ? colors.mint
      : colors.inkFaint;

  return (
    <View
      style={{ height: NODE_ROW_HEIGHT, transform: [{ translateX: offset }] }}
      className="items-center"
    >
      {/* Lingkaran, dipusatkan di NODE_CENTER_Y */}
      <View className="absolute items-center" style={{ top: NODE_CENTER_Y - (active ? 58 : 40) }}>
        {active ? (
          <Animated.View
            style={[
              { position: 'absolute', top: -42, zIndex: 10, alignItems: 'center' },
              chipStyle,
            ]}
          >
            <Chip label="Mulai" icon="flash-outline" tone="sun" />
            <View
              className="h-0 w-0"
              style={{
                borderLeftWidth: 7,
                borderRightWidth: 7,
                borderTopWidth: 8,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderTopColor: colors.sunDark,
              }}
            />
          </Animated.View>
        ) : null}

        <Pressable
          onPress={handlePress}
          onPressIn={() => press.set(withSpring(1, spring))}
          onPressOut={() => press.set(withSpring(0, spring))}
          onHoverIn={() => hover.set(withSpring(1, spring))}
          onHoverOut={() => hover.set(withSpring(0, spring))}
          accessibilityRole="button"
          accessibilityLabel={`Level ${index + 1}: ${title}${locked ? ' (terkunci)' : ''}`}
        >
          <Animated.View style={wrapStyle}>
            <View
              className={`items-center justify-center rounded-full ${active ? 'h-[116px] w-[116px] bg-sky-halo' : ''}`}
            >
              {active ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    {
                      position: 'absolute',
                      width: 116,
                      height: 116,
                      borderRadius: 999,
                      borderWidth: 4,
                      borderColor: colors.skyLight,
                    },
                    ringStyle,
                  ]}
                />
              ) : null}
              {/* tombol 3D: tepi gelap + muka yang turun saat ditekan */}
              <View style={{ width: SIZE, height: SIZE }}>
                <View
                  className={`absolute rounded-full ${edge}`}
                  style={{ top: DEPTH, width: SIZE, height: SIZE - DEPTH }}
                />
                <Animated.View style={faceStyle}>
                  <View
                    className={`items-center justify-center rounded-full ${face}`}
                    style={{ width: SIZE, height: SIZE - DEPTH }}
                  >
                    {active ? (
                      <View className="h-14 w-14 items-center justify-center rounded-full bg-[#AEE0FF]">
                        <Ionicons
                          name="play"
                          size={26}
                          color={colors.primaryDeep}
                          style={{ marginLeft: 3 }}
                        />
                      </View>
                    ) : (
                      <Ionicons name={icon} size={28} color={iconColor} />
                    )}
                  </View>
                </Animated.View>
              </View>
            </View>
          </Animated.View>
        </Pressable>
      </View>

      {/* Label */}
      <View className="absolute items-center" style={{ top: NODE_CENTER_Y + (active ? 64 : 50) }}>
        <Text
          className={`text-center font-body-md text-lg ${locked ? 'text-ink-muted' : 'text-ink'}`}
        >
          {index + 1}. {title}
        </Text>
        {!locked ? (
          <Chip
            label={`${challengeCount} soal`}
            icon="code-slash-outline"
            tone="muted"
            className="mt-1.5 self-center"
          />
        ) : null}
      </View>
    </View>
  );
}
