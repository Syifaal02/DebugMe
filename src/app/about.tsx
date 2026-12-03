import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { RichText } from '@/components/ui/RichText';
import { Screen } from '@/components/ui/Screen';
import { colors } from '@/constants/theme';
import { localLevels } from '@/content';

/**
 * Tentang DebugMe: identitas aplikasi, target pengguna, dan tujuan pembelajaran
 * (fitur minimum Panduan Tugas Besar IK300). Bisa dibuka tanpa login (dari Login) maupun dari Profil.
 * Daftar level dibaca dari src/content (lokal) supaya tetap tampil tanpa internet/sesi.
 * (PIC: Front End 2)
 */

const TARGET = [
  { icon: 'school-outline', text: 'Siswa SMK Program Keahlian PPLG Fase E (kelas X) yang sedang belajar dasar pemrograman.' },
  { icon: 'sparkles-outline', text: 'Pembelajar pemula yang baru mengenal logika pemrograman.' },
  { icon: 'people-outline', text: 'Guru pemrograman yang membutuhkan media latihan pendukung di luar jam pelajaran.' },
] as const;

/** Capaian pembelajaran Modul 1 — samakan rumusannya dengan tim konten. */
const TUJUAN = [
  'Menjelaskan bahwa kondisi di bahasa C bernilai benar (`1`) atau salah (`0`) dan memakai operator relasional.',
  'Menulis percabangan `if`, `if-else`, dan rantai `else if` dengan urutan kondisi yang tepat.',
  'Menggabungkan beberapa syarat dengan operator logika `&&`, `||`, dan `!`.',
  'Menyusun keputusan bertingkat dengan **nested if**.',
  'Menerapkan percabangan untuk menyelesaikan studi kasus seleksi beasiswa.',
];

const CARA_BELAJAR = [
  { icon: 'book-outline', text: 'Baca 3 materi singkat di setiap level.' },
  { icon: 'flash-outline', text: 'Kerjakan 5 soal dan dapatkan umpan balik langsung.' },
  { icon: 'heart-outline', text: 'Jawaban salah mengurangi 1 heart; pelajari penjelasannya lalu coba lagi.' },
  { icon: 'lock-open-outline', text: 'Selesaikan level untuk membuka level berikutnya.' },
] as const;

export default function About() {
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen
      scroll
      className="pt-5"
      header={
        <View className="flex-row items-center gap-4 border-b border-surface-low px-5 py-4">
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Kembali">
            <Ionicons name="arrow-back" size={26} color={colors.ink} />
          </Pressable>
          <Text className="flex-1 font-body-bold text-xl text-ink">Tentang DebugMe</Text>
        </View>
      }
    >
      {/* Identitas aplikasi */}
      <View className="rounded-[32px] bg-surface-low p-6">
        <Text className="font-body-xb text-3xl text-primary-deep">
          Debug<Text className="text-sun-ink">Me</Text>
        </Text>
        <Text className="mt-1 font-body-bold text-base text-ink">Kuasai logika coding lewat tantangan seru!</Text>
        <RichText className="mt-3 text-[15px] leading-6">
          Aplikasi belajar **struktur percabangan bahasa C** dengan materi singkat (microlearning), soal interaktif,
          dan gamifikasi.
        </RichText>
      </View>

      <Section title="Untuk siapa?" />
      <Card>
        {TARGET.map((t, i) => (
          <Row key={t.text} icon={t.icon} text={t.text} last={i === TARGET.length - 1} />
        ))}
      </Card>

      <Section title="Tujuan pembelajaran" />
      <Card>
        <Text className="mb-3 font-body-md text-sm text-ink-soft">Setelah menyelesaikan Modul 1, kamu mampu:</Text>
        {TUJUAN.map((t, i) => (
          <View key={t} className={`flex-row gap-3 ${i === TUJUAN.length - 1 ? '' : 'mb-3'}`}>
            <View className="h-7 w-7 items-center justify-center rounded-full bg-sky-soft">
              <Text className="font-body-bold text-sm text-primary">{i + 1}</Text>
            </View>
            <RichText className="flex-1 text-[15px] leading-6">{t}</RichText>
          </View>
        ))}
      </Card>

      <Section title="Peta materi" />
      <View className="gap-3">
        {localLevels.map((level) => (
          <Card key={level.id}>
            <Chip label={`Level ${level.order}`} icon="flag-outline" tone="sky" />
            <Text className="mt-2 font-body-bold text-base text-ink">{level.title}</Text>
            {level.description ? <RichText className="mt-1 text-sm leading-6">{level.description}</RichText> : null}
          </Card>
        ))}
      </View>

      <Section title="Cara belajar" />
      <Card>
        {CARA_BELAJAR.map((c, i) => (
          <Row key={c.text} icon={c.icon} text={c.text} last={i === CARA_BELAJAR.length - 1} />
        ))}
      </Card>

      <Text className="mt-8 text-center font-body-md text-xs text-ink-muted">
        Versi {version} · Kelompok 2 · IK300 Mobile Programming{'\n'}Pendidikan Ilmu Komputer, Universitas Pendidikan Indonesia
      </Text>
    </Screen>
  );
}

function Section({ title }: { title: string }) {
  return <Text className="mb-3 mt-6 font-body-xb text-xl text-ink">{title}</Text>;
}

function Row({ icon, text, last }: { icon: keyof typeof Ionicons.glyphMap; text: string; last?: boolean }) {
  return (
    <View className={`flex-row items-start gap-3 ${last ? '' : 'mb-3'}`}>
      <Ionicons name={icon} size={20} color={colors.primary} style={{ marginTop: 2 }} />
      <Text className="flex-1 font-body text-[15px] leading-6 text-ink-soft">{text}</Text>
    </View>
  );
}
