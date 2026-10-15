import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

/**
 * Latar langit DebugMe (frame Figma "Home Load"):
 * biru #89CDF9 + cahaya putih di atas + pudar #8AD2FE di bawah.
 * `solid={false}` = hanya lapisan gradient (untuk ditaruh di atas maskot splash).
 */
export function SkyBackground({ solid = true }: { solid?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, solid && { backgroundColor: colors.sky }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.72)', 'rgba(138,210,254,0)']}
        locations={[0, 0.58]}
        style={[styles.band, { top: 0 }]}
      />
      <LinearGradient
        colors={['rgba(138,210,254,0)', colors.skyGlow]}
        locations={[0, 0.89]}
        style={[styles.band, { bottom: 0 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0, height: 329 },
});
