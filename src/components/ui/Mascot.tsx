import { Image, View, type ImageStyle, type StyleProp } from 'react-native';

/** Maskot kucing DebugMe (badan penuh). Ganti/ tambah pose di assets/images/ (PIC: Front End 1). */
export function Mascot({ size = 160, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={require('../../../assets/images/mascot.png')}
      style={[{ width: size * 0.71, height: size }, style]}
      resizeMode="contain"
    />
  );
}

/** Kepala maskot saja (dipakai di Contoh Nyata & feedback). `boxClassName` = latar kotak/lingkaran opsional. */
export function MascotHead({ size = 48, boxClassName }: { size?: number; boxClassName?: string }) {
  const img = (
    <Image source={require('../../../assets/images/mascot-head.png')} style={{ width: size, height: size }} resizeMode="contain" />
  );
  if (!boxClassName) return img;
  return <View className={`items-center justify-center overflow-hidden ${boxClassName}`}>{img}</View>;
}
