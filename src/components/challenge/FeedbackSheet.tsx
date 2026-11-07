import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { MascotHead } from '@/components/ui/Mascot';
import { RichText } from '@/components/ui/RichText';
import { colors } from '@/constants/theme';
import type { EvaluateResult } from '@/types/user';

interface Props {
  result: EvaluateResult;
  /** Benar → lanjut soal berikutnya. Salah → tutup sheet & coba lagi soal yang sama. */
  onContinue: () => void;
  /** Salah → buka kembali materi level ini. */
  onReview?: () => void;
}

const sheetShadow = {
  shadowColor: '#1B1A24',
  shadowOpacity: 0.12,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: -6 },
  elevation: 12,
};

// TODO(Front End 1): tambahkan animasi Lottie (assets/animations) untuk +XP dan -1 heart.
/** Bottom sheet Instant Feedback: "Bagus Sekali!" (+XP) atau "Hampir Sampai!" (−1 Hati) + remedial. */
export function FeedbackSheet({ result, onContinue, onReview }: Props) {
  const ok = result.correct;

  // Sheet naik dari bawah, lalu label & chip XP/heart "pop".
  const rise = useSharedValue(0);
  const pop = useSharedValue(0);
  useEffect(() => {
    rise.set(withSpring(1, { damping: 16, stiffness: 160 }));
    pop.set(
      withDelay(
        180,
        withSequence(withTiming(1.15, { duration: 160 }), withSpring(1, { damping: 6 })),
      ),
    );
  }, [rise, pop]);
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - rise.value) * 360 }] }));
  const badge = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <Animated.View style={sheet}>
      <View className="rounded-t-[32px] bg-white px-5 pb-6 pt-3" style={sheetShadow}>
        <View className="mb-4 h-1.5 w-10 self-center rounded-full bg-surface-high" />
        <View className="mb-4 flex-row items-center justify-between">
          <Animated.View style={badge}>
            <View
              className={`flex-row items-center gap-2 rounded-full px-4 py-2 ${ok ? 'bg-mint-soft' : 'bg-danger-soft'}`}
            >
              <Ionicons
                name={ok ? 'checkmark-circle' : 'alert-circle'}
                size={26}
                color={ok ? colors.mint : colors.danger}
              />
              <Text className={`font-body-bold text-2xl ${ok ? 'text-mint' : 'text-danger'}`}>
                {ok ? 'Bagus Sekali!' : 'Hampir Sampai!'}
              </Text>
            </View>
          </Animated.View>
          <Animated.View style={badge}>
            <View
              className={`flex-row items-center gap-1 rounded-full px-3 py-1.5 ${ok ? 'bg-sun' : 'bg-danger-softer'}`}
            >
              <Ionicons
                name={ok ? 'star' : 'heart-dislike'}
                size={14}
                color={ok ? colors.ink : colors.danger}
              />
              <Text className={`font-body-bold text-sm ${ok ? 'text-ink' : 'text-danger'}`}>
                {ok ? `+${result.xpGained} XP` : '−1 Hati'}
              </Text>
            </View>
          </Animated.View>
        </View>
        <View className="mb-4 flex-row gap-3 rounded-3xl bg-surface-low p-4">
          <MascotHead size={44} mood={ok ? 'happy' : 'sad'} />
          <View className="flex-1">
            <RichText className="text-[15px] leading-6">
              {result.feedback || (ok ? 'Jawabanmu benar!' : 'Coba periksa lagi jawabanmu.')}
            </RichText>
          </View>
        </View>
        {ok ? (
          <Button title="LANJUTKAN" iconRight="arrow-forward" onPress={onContinue} />
        ) : (
          <View className="flex-row gap-3">
            {onReview ? (
              <Button
                title="LIHAT MATERI"
                icon="book-outline"
                variant="outline"
                size="sm"
                onPress={onReview}
                className="flex-1"
              />
            ) : null}
            <Button
              title="COBA LAGI"
              icon="refresh"
              size="sm"
              onPress={onContinue}
              className="flex-1"
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}
