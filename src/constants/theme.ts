import type { TextStyle } from 'react-native';

/** Token warna untuk tempat yang tidak bisa memakai className (ikon, navigator, gradient, SVG). Sama dengan tailwind.config.js. */
export const colors = {
  primary: '#00658C',
  primaryDeep: '#005B7F',
  surface: '#FCF8FF',
  surfaceLow: '#F6F2FF',
  surfaceMid: '#F0ECFA',
  surfaceHigh: '#EAE6F4',
  surfaceLine: '#E5E0EE',
  ink: '#1B1A24',
  inkSoft: '#40484E',
  inkMuted: '#70787F',
  inkFaint: '#8C9299',
  skyHeader: '#91D5FF',
  skyLight: '#8BD3FF',
  skySoft: '#C5E7FF',
  sun: '#FBE36A',
  sunDark: '#DEC651',
  sunInk: '#746400',
  sunNum: '#C99A00',
  mint: '#006B53',
  mintDeep: '#00614B',
  mintBright: '#74FAD0',
  mintMid: '#5AE1B8',
  danger: '#BA1A1A',
  flame: '#FF9640',
  flameLight: '#FFD36E',
  white: '#FFFFFF',
  // khusus splash
  sky: '#89CDF9',
  skyGlow: '#8AD2FE',
  skyInk: '#38BDF8',
  night: '#0F0069',
  amber: '#E29100',
} as const;

/** Matikan ligature JetBrains Mono supaya `==` dan `!=` tidak berubah jadi simbol ═ / ≠. Pasang di setiap teks kode. */
export const monoText: TextStyle = { fontVariant: ['no-contextual', 'no-common-ligatures'] };

/** Bayangan lembut untuk kartu putih. */
export const cardShadow = {
  shadowColor: '#1B1A24',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
