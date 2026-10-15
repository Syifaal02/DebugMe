import { Stack } from 'expo-router';

/** Alur satu level: learn (microlearning) → challenge → complete. */
export default function LessonLayout() {
  return <Stack screenOptions={{ headerShown: false, gestureEnabled: false, animation: 'slide_from_right' }} />;
}
