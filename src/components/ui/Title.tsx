import type { ReactNode } from 'react';
import { Text } from 'react-native';
import { titleShadow } from '@/constants/theme';

/** Judul layar bergaya logo (Lilita One, putih, berbayang). */
export function Title({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Text className={`font-display text-4xl text-white ${className}`} style={titleShadow}>
      {children}
    </Text>
  );
}
