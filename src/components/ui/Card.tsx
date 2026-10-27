import type { ReactNode } from 'react';
import { View } from 'react-native';
import { cardShadow } from '@/constants/theme';

/** Kartu putih dengan bayangan lembut. `outlined` = garis tepi abu-ungu tanpa bayangan (Pelajaran Selesai, Streak). */
export function Card({ children, className = '', outlined }: { children: ReactNode; className?: string; outlined?: boolean }) {
  return (
    <View
      className={`rounded-3xl bg-white p-4 ${outlined ? 'border-2 border-surface-high' : ''} ${className}`}
      style={outlined ? undefined : cardShadow}
    >
      {children}
    </View>
  );
}
