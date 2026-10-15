import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { SkyBackground } from './SkyBackground';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  className?: string;
  edges?: Edge[];
  footer?: ReactNode;
  /** 'sky' = latar langit (default). 'plain' = latar polos lama (dipakai Profil). */
  tone?: 'sky' | 'plain';
}

/** Wrapper layar standar: safe area + latar + footer opsional (tombol LANJUTKAN). */
export function Screen({ children, scroll, className = '', edges = ['top', 'bottom'], footer, tone = 'sky' }: Props) {
  const sky = tone === 'sky';
  return (
    <SafeAreaView edges={edges} className={`flex-1 ${sky ? 'bg-sky' : 'bg-surface'}`}>
      {sky ? <SkyBackground /> : null}
      {scroll ? (
        <ScrollView contentContainerClassName={`px-5 pb-8 ${className}`} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 px-5 ${className}`}>{children}</View>
      )}
      {footer ? <View className="px-5 pb-3 pt-2">{footer}</View> : null}
    </SafeAreaView>
  );
}
