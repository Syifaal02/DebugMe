/** Token warna untuk tempat yang tidak bisa memakai className (ikon, navigator, gradient, Lottie). */
export const colors = {
  // tema langit
  sky: '#89CDF9',
  skyGlow: '#8AD2FE',
  skyPale: '#DDF0FD',
  skyInk: '#38BDF8',
  sun: '#FBE56A',
  night: '#0F0069',
  nightSoft: '#3C4A42',
  lavender: '#EAEDFF',
  leaf: '#10B981',
  leafDark: '#006C49',
  amber: '#E29100',
  // token lama
  brand: '#076CF7',
  brandDark: '#0B4F7A',
  brandLight: '#E6F4FE',
  accent: '#F9DC5C',
  heart: '#E5484D',
  xp: '#F5A623',
  success: '#2EB67D',
  danger: '#E5484D',
  surface: '#F7F5FF',
  card: '#FFFFFF',
  ink: '#14142B',
  inkSoft: '#4E4B66',
  inkMuted: '#A0A3BD',
} as const;

/** Bayangan teks judul "DebugMe" (text-shadow: 0 4px 24px #89CDF9). */
export const titleShadow = {
  textShadowColor: 'rgba(15, 0, 105, 0.18)',
  textShadowOffset: { width: 0, height: 3 },
  textShadowRadius: 12,
} as const;
