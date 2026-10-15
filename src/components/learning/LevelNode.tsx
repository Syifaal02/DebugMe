import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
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

const OFFSETS = [0, 60, 30, -40, -60, -20, 40];
const nodeShadow = { shadowColor: '#0F0069', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 4 };

/** Satu titik di peta learning path (zig-zag seperti Duolingo). */
export function LevelNode({ index, title, challengeCount, state, onPress }: Props) {
  const offset = OFFSETS[index % OFFSETS.length];
  return (
    <Pressable
      onPress={onPress}
      disabled={state === 'locked'}
      className="items-center py-4"
      style={{ transform: [{ translateX: offset }] }}
    >
      {state === 'active' ? (
        <View className="mb-2">
          <Chip label="Mulai" icon="flash" tone="accent" />
        </View>
      ) : null}
      <View
        className={`h-20 w-20 items-center justify-center rounded-full border-4 ${
          state === 'active' ? 'border-white bg-sun' : state === 'completed' ? 'border-white bg-leaf' : 'border-white/60 bg-white/40'
        }`}
        style={state === 'locked' ? undefined : nodeShadow}
      >
        <Ionicons
          name={state === 'active' ? 'play' : state === 'completed' ? 'checkmark' : 'lock-closed'}
          size={30}
          color={state === 'active' ? colors.skyInk : state === 'completed' ? '#FFFFFF' : colors.inkMuted}
        />
      </View>
      <View className={`mt-2 rounded-full px-3 py-0.5 ${state === 'locked' ? '' : 'bg-white/70'}`}>
        <Text className={`font-heading text-sm ${state === 'locked' ? 'text-night/50' : 'text-night'}`}>
          {index + 1}. {title}
        </Text>
      </View>
      {state !== 'locked' ? (
        <Text className="mt-0.5 font-mono text-[11px] text-night/70">{challengeCount} soal</Text>
      ) : null}
    </Pressable>
  );
}
