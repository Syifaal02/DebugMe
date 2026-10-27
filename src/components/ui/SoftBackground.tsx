import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

/** Latar layar auth: putih keunguan dengan semburat biru di kanan atas dan kuning di kiri. */
export function SoftBackground() {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={['#E4F0FF', '#FCF8FF', '#FCF8FF', '#FFF6DE']}
      locations={[0, 0.35, 0.6, 1]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 0.7 }}
      style={StyleSheet.absoluteFill}
    />
  );
}
