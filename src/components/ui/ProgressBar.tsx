import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { colors } from '@/constants/theme';

interface Props {
  value: number;
  className?: string;
  /** Kelas warna isi (default biru muda). */
  color?: string;
  /** Isi bergradasi biru → hijau → kuning (target harian di Pelajaran Selesai). */
  gradient?: boolean;
}

export function ProgressBar({ value, className = '', color = 'bg-sky-light', gradient }: Props) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View className={`h-2.5 overflow-hidden rounded-full bg-surface-high ${className}`}>
      {gradient ? (
        <LinearGradient
          colors={[colors.skyLight, colors.mintMid, colors.sun]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ height: '100%', width: `${pct}%`, borderRadius: 999 }}
        />
      ) : (
        <View className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      )}
    </View>
  );
}
