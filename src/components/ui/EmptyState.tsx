import { Text, View } from 'react-native';
import { Mascot } from './Mascot';

export function EmptyState({ title, message }: { title: string; message?: string }) {
  return (
    <View className="items-center justify-center py-10">
      <Mascot size={110} />
      <Text className="mt-4 text-center font-heading text-lg text-night">{title}</Text>
      {message ? <Text className="mt-1 text-center font-body text-sm text-night/70">{message}</Text> : null}
    </View>
  );
}
