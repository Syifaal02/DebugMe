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
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.surfaceLow, height: 72, paddingTop: 8, paddingBottom: 10 },
        tabBarLabelStyle: { fontSize: 13, fontFamily: 'PlusJakartaSans_700Bold' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} color={color as string} size={24} />,
        }}
      />
      <Tabs.Screen
        name="materi"
        options={{
          title: 'Materi',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'book' : 'book-outline'} color={color as string} size={24} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'analytics' : 'analytics-outline'} color={color as string} size={24} />,
        }}
      />
    </Tabs>
  );
}
