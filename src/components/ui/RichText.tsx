import { Text } from 'react-native';

/** Paragraf dengan dukungan `inline code` (backtick) dan **tebal**. */
export function RichText({ children, className = '' }: { children: string; className?: string }) {
  const color = /\btext-(ink|night|white|brand|danger|success)/.test(className) ? '' : 'text-night/80';
  const parts = children.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Text className={`font-body text-[15px] leading-6 ${color} ${className}`}>
      {parts.map((p, i) => {
        if (p.startsWith('`'))
          return (
            <Text key={i} className="bg-white/80 font-mono text-[13px] text-night">
              {` ${p.slice(1, -1)} `}
            </Text>
          );
        if (p.startsWith('**'))
          return (
            <Text key={i} className="font-body-bold text-night">
              {p.slice(2, -2)}
            </Text>
          );
        return p;
      })}
    </Text>
  );
}
