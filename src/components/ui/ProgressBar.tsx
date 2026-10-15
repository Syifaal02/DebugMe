import { View } from 'react-native';

/** Progress bar Figma: track lavender #EAEDFF, isi kuning. */
export function ProgressBar({ value, className = '', color = 'bg-sun' }: { value: number; className?: string; color?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View className={`h-2 overflow-hidden rounded-full bg-lavender ${className}`}>
      <View className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </View>
  );
}
