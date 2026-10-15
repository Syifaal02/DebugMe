import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

/** Bottom navigation: Home · Materi · Progress (wireframe Home). */
export default function TabsLayout() {
  const status = useAuthStore((s) => s.status);
  if (status === 'unauthenticated') return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.night,
        tabBarInactiveTintColor: colors.skyInk,
        tabBarStyle: { backgroundColor: colors.skyPale, borderTopColor: '#FFFFFF', borderTopWidth: 1, height: 64, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontFamily: 'SpaceGrotesk_700Bold' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="materi"
        options={{ title: 'Materi', tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress', tabBarIcon: ({ color, size }) => <Ionicons name="analytics-outline" color={color} size={size} /> }}
      />
    </Tabs>
  );
}
