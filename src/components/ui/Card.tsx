import type { ReactNode } from 'react';
import { View } from 'react-native';

const shadow = { shadowColor: '#0F0069', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2 };

/** Kartu kaca (glass) di atas latar langit: putih transparan + garis putih. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`rounded-2xl border border-white/70 bg-white/60 p-4 ${className}`} style={shadow}>
      {children}
    </View>
  );
}
