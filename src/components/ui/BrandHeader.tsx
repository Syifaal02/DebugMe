import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { MascotHead } from './Mascot';

/** Logo layar auth: kotak biru berisi kepala maskot + "DebugMe .id" + judul & subjudul. */
export function BrandHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View className="mt-6 items-center">
      <View>
        <MascotHead size={88} boxClassName="h-[88px] w-[88px] rounded-[22px] bg-sky-light" />
        <Ionicons name="sparkles" size={22} color={colors.sun} style={{ position: 'absolute', top: -6, right: -10 }} />
      </View>
      <Text className="mt-3 font-body-xb text-[30px] text-primary">
        Debug <Text className="text-ink">Me</Text> <Text className="font-mono-bold text-lg text-mint">.id</Text>
      </Text>
      <Text className="mt-1 font-body-bold text-xl text-ink">{title}</Text>
      <Text className="mt-0.5 font-body text-sm text-ink-soft">{subtitle}</Text>
    </View>
  );
}
