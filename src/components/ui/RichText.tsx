import { Text } from 'react-native';
import { monoText } from '@/constants/theme';

/** Paragraf dengan dukungan `inline code` (backtick) dan **tebal**. */
export function RichText({ children, className = '' }: { children: string; className?: string }) {
  const color = /\btext-(ink|white|primary|danger|mint|sun)/.test(className) ? '' : 'text-ink-soft';
  const size = /\btext-(xs|sm|base|lg|\d?xl|\[)/.test(className) ? '' : 'text-base';
  const leading = /\bleading-/.test(className) ? '' : 'leading-7';
  const parts = children.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Text className={`font-body ${size} ${leading} ${color} ${className}`}>
      {parts.map((p, i) => {
        if (p.startsWith('`'))
          return (
            <Text key={i} className="rounded-md bg-surface-mid font-mono-bold text-[15px] text-primary" style={monoText}>
              {` ${p.slice(1, -1)} `}
            </Text>
          );
        if (p.startsWith('**'))
          return (
            <Text key={i} className="font-body-bold text-ink">
              {p.slice(2, -2)}
            </Text>
          );
        return p;
      })}
    </Text>
  );
}
