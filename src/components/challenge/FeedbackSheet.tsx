import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { RichText } from '@/components/ui/RichText';
import type { EvaluateResult } from '@/types/user';

interface Props {
  result: EvaluateResult;
  onContinue: () => void;
  continueLabel?: string;
}

// TODO(Front End 1): tambahkan animasi Lottie (assets/animations) untuk +XP dan -1 heart.
/** Bottom sheet Instant Feedback: "Bagus Sekali!" (+XP) atau "Hampir Sampai!" (−1 Hati) + remedial. */
export function FeedbackSheet({ result, onContinue, continueLabel = 'LANJUTKAN' }: Props) {
  const ok = result.correct;
  return (
    <View className="rounded-t-3xl border-t-2 border-white bg-sky-pale px-5 pb-6 pt-3 shadow-lg">
      <View className="mb-3 h-1 w-10 self-center rounded-full bg-white" />
      <View className="mb-3 flex-row items-center justify-between">
        <View className={`flex-row items-center gap-2 rounded-full px-3 py-1.5 ${ok ? 'bg-lavender' : 'bg-danger-light'}`}>
          <Ionicons name={ok ? 'checkmark-circle' : 'alert-circle'} size={18} color={ok ? '#10B981' : '#E5484D'} />
          <Text className={`font-heading text-base ${ok ? 'text-leaf-dark' : 'text-danger'}`}>{ok ? 'Bagus Sekali!' : 'Hampir Sampai!'}</Text>
        </View>
        <View className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${ok ? 'bg-sun' : 'bg-danger-light'}`}>
          <Ionicons name={ok ? 'star' : 'heart'} size={12} color={ok ? '#0F0069' : '#E5484D'} />
          <Text className={`font-mono-bold text-xs ${ok ? 'text-night' : 'text-danger'}`}>
            {ok ? `+${result.xpGained} XP` : '−1 Hati'}
          </Text>
        </View>
      </View>
      <View className="mb-4 flex-row gap-3 rounded-xl border border-white bg-white/70 p-3">
        <Mascot size={44} />
        <View className="flex-1">
          <RichText className="text-[13px]">{result.feedback || (ok ? 'Jawabanmu benar!' : 'Coba periksa lagi jawabanmu.')}</RichText>
        </View>
      </View>
      <Button title={continueLabel} iconRight="arrow-forward" onPress={onContinue} />
    </View>
  );
}
