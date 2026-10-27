import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  className?: string;
  edges?: Edge[];
  /** Bagian tetap di atas konten (mis. LessonHeader). */
  header?: ReactNode;
  footer?: ReactNode;
  /** Latar belakang tambahan (mis. SoftBackground di layar auth). */
  background?: ReactNode;
}

/** Wrapper layar standar: safe area + latar #FCF8FF + header/footer opsional (tombol LANJUTKAN). */
export function Screen({ children, scroll, className = '', edges = ['top', 'bottom'], header, footer, background }: Props) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-surface">
      {background}
      {header}
      {scroll ? (
        <ScrollView contentContainerClassName={`px-5 pb-8 ${className}`} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 px-5 ${className}`}>{children}</View>
      )}
      {footer ? <View className="bg-surface px-5 pb-3 pt-3">{footer}</View> : null}
    </SafeAreaView>
  );
}
