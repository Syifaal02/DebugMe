/** @type {import('tailwindcss').Config} */
// Design system DebugMe (PIC: Front End 2). Warna & font mengikuti frame Figma "Home Load".
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // Wajib 'class' karena app.json memaksa userInterfaceStyle "light" (kalau 'media', NativeWind error di web).
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // --- tema langit (dipakai semua layar kecuali Profil) ---
        sky: { DEFAULT: '#89CDF9', glow: '#8AD2FE', pale: '#DDF0FD', ink: '#38BDF8' },
        sun: { DEFAULT: '#FBE56A', dark: '#E8C93A' },
        night: { DEFAULT: '#0F0069', soft: '#3C4A42' },
        lavender: '#EAEDFF',
        leaf: { DEFAULT: '#10B981', dark: '#006C49' },
        // --- token lama (masih dipakai halaman Profil) ---
        brand: { DEFAULT: '#076CF7', dark: '#0B4F7A', light: '#E6F4FE', sky: '#8FD3FE' },
        accent: { DEFAULT: '#F9DC5C', dark: '#E8C33A' },
        heart: { DEFAULT: '#E5484D', light: '#FDECEC' },
        xp: { DEFAULT: '#F5A623', light: '#FFF6DB' },
        success: { DEFAULT: '#2EB67D', light: '#E3F7EE' },
        danger: { DEFAULT: '#E5484D', light: '#FDECEC' },
        surface: { DEFAULT: '#F7F5FF', card: '#FFFFFF', muted: '#EEF0F6' },
        ink: { DEFAULT: '#14142B', soft: '#4E4B66', muted: '#A0A3BD' },
        code: { bg: '#1E1E2E', text: '#E4E4F0', comment: '#7A7A9A' },
      },
      // Nama font = nama yang didaftarkan useFonts di src/app/_layout.tsx
      fontFamily: {
        display: ['LilitaOne_400Regular'],
        heading: ['SpaceGrotesk_700Bold'],
        body: ['PlusJakartaSans_400Regular'],
        'body-bold': ['PlusJakartaSans_700Bold'],
        mono: ['JetBrainsMono_500Medium'],
        'mono-bold': ['JetBrainsMono_700Bold'],
      },
      borderRadius: { xl2: '20px' },
    },
  },
  plugins: [],
};
