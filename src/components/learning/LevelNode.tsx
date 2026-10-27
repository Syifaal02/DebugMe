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

/** Tinggi tiap baris peta & posisi tengah lingkaran — dipakai juga untuk menggambar jalur putus-putus di Home. */
export const NODE_ROW_HEIGHT = 210;
export const NODE_CENTER_Y = 100;
export const OFFSETS = [0, 56, -56, 24, -48, 52, 0];

/** Satu titik di peta learning path (zig-zag seperti Duolingo). */
export function LevelNode({ index, title, challengeCount, state, onPress }: Props) {
  const offset = OFFSETS[index % OFFSETS.length];
  const locked = state === 'locked';
  return (
    <View style={{ height: NODE_ROW_HEIGHT, transform: [{ translateX: offset }] }} className="items-center">
      {/* Lingkaran, dipusatkan di NODE_CENTER_Y */}
      <View className="absolute items-center" style={{ top: NODE_CENTER_Y - (state === 'active' ? 58 : 40) }}>
        {state === 'active' ? (
          <View className="absolute -top-[42px] z-10 items-center">
            <Chip label="Mulai" icon="flash-outline" tone="sun" />
            <View
              className="h-0 w-0"
              style={{ borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.sunDark }}
            />
          </View>
        ) : null}
        <Pressable onPress={onPress} disabled={locked}>
          {state === 'active' ? (
            <View className="h-[116px] w-[116px] items-center justify-center rounded-full bg-sky-halo">
              <View className="h-20 w-20 items-center justify-center rounded-full border-b-[6px] border-primary bg-sky-light">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-[#AEE0FF]">
                  <Ionicons name="play" size={26} color={colors.primaryDeep} style={{ marginLeft: 3 }} />
                </View>
              </View>
            </View>
          ) : (
            <View
              className={`h-20 w-20 items-center justify-center rounded-full border-b-[6px] ${
                state === 'completed' ? 'border-mint bg-mint-bright' : 'border-surface-edge bg-surface-high'
              }`}
            >
              <Ionicons
                name={state === 'completed' ? 'checkmark' : 'lock-closed'}
                size={28}
                color={state === 'completed' ? colors.mint : colors.inkFaint}
              />
            </View>
          )}
        </Pressable>
      </View>

      {/* Label */}
      <View className="absolute items-center" style={{ top: NODE_CENTER_Y + (state === 'active' ? 64 : 50) }}>
        <Text className={`text-center font-body-md text-lg ${locked ? 'text-ink-muted' : 'text-ink'}`}>
          {index + 1}. {title}
        </Text>
        {!locked ? <Chip label={`${challengeCount} soal`} icon="code-slash-outline" tone="muted" className="mt-1.5 self-center" /> : null}
      </View>
    </View>
  );
}
