/** @type {import('tailwindcss').Config} */
// Design system DebugMe (PIC: Front End 2). Warna diambil langsung dari prototype Figma (palet ala Material 3).
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // Wajib 'class' karena app.json memaksa userInterfaceStyle "light" (kalau 'media', NativeWind error di web).
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#00658C', deep: '#005B7F', ink: '#004C6A' },
        sky: {
          DEFAULT: '#89CDF9', // latar splash
          glow: '#8AD2FE',
          pale: '#DDF0FD',
          ink: '#38BDF8', // teks biru di splash
          header: '#91D5FF', // header Home
          light: '#8BD3FF', // isi progress bar, chip level
          soft: '#C5E7FF', // lingkaran huruf opsi, chip "% Selesai"
          tint: '#E6F1FF', // opsi terpilih
          halo: '#E2EFFF', // lingkaran luar node aktif
        },
        sun: {
          DEFAULT: '#FBE36A', // tombol utama
          dark: '#DEC651', // tepi bawah tombol
          soft: '#FEF7D2', // kotak bonus XP
          chip: '#FDF1B4', // chip "Contoh Nyata"
          pale: '#FDF4C3',
          rekor: '#FCF0C3',
          ink: '#746400',
          deep: '#6D5E00',
          num: '#C99A00',
        },
        surface: {
          DEFAULT: '#FCF8FF', // latar layar
          low: '#F6F2FF', // input, kotak catatan
          mid: '#F0ECFA', // chip konsep, inline code
          high: '#EAE6F4', // track progress, tombol nonaktif
          line: '#E5E0EE',
          edge: '#D5D2E3',
        },
        ink: { DEFAULT: '#1B1A24', soft: '#40484E', muted: '#70787F', faint: '#8C9299', ghost: '#BFC7CF' },
        mint: { DEFAULT: '#006B53', deep: '#00614B', soft: '#BDF3E3', bright: '#74FAD0' },
        danger: { DEFAULT: '#BA1A1A', soft: '#FFDAD6', softer: '#FFE5E2' },
        code: { bg: '#1E2330', head: '#171B26', tab: '#252B3C', text: '#E4E6F0', comment: '#676E95' },
        // khusus splash (frame "Home Load")
        night: { DEFAULT: '#0F0069', soft: '#3C4A42' },
        lavender: '#EAEDFF',
        leaf: { DEFAULT: '#10B981', dark: '#006C49' },
      },
      // Nama font = nama yang didaftarkan useFonts di src/app/_layout.tsx
      fontFamily: {
        body: ['PlusJakartaSans_400Regular'],
        'body-md': ['PlusJakartaSans_500Medium'],
        'body-sb': ['PlusJakartaSans_600SemiBold'],
        'body-bold': ['PlusJakartaSans_700Bold'],
        'body-xb': ['PlusJakartaSans_800ExtraBold'],
        mono: ['JetBrainsMono_500Medium'],
        'mono-bold': ['JetBrainsMono_700Bold'],
        // khusus splash
        display: ['LilitaOne_400Regular'],
        heading: ['SpaceGrotesk_700Bold'],
      },
    },
  },
  plugins: [],
};
