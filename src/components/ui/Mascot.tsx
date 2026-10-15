import { Image, type ImageStyle, type StyleProp } from 'react-native';

/** Maskot kucing DebugMe. Ganti/ tambah pose di assets/images/ (PIC: Front End 1). */
export function Mascot({ size = 160, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={require('../../../assets/images/mascot.png')}
      style={[{ width: size * 0.71, height: size }, style]}
      resizeMode="contain"
    />
  );
}
