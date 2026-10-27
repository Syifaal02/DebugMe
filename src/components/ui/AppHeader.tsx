import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatBadges } from './StatBadges';

/** Header biru tab utama: "DebugMe" + streak/heart/XP + tombol profil. Ikut mewarnai area status bar. */
export function AppHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View className="bg-sky-header px-5 pb-4" style={{ paddingTop: insets.top + 12 }}>
      <View className="flex-row items-center justify-between">
        <Text className="font-body-xb text-2xl text-primary-deep">DebugMe</Text>
        <View className="flex-row items-center gap-2">
          <StatBadges />
          <Pressable onPress={() => router.push('/profile')} className="h-11 w-11 items-center justify-center rounded-full bg-primary">
            <Ionicons name="person-outline" size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
