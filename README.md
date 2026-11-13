# DebugMe 🐱

Aplikasi mobile pembelajaran **struktur percabangan bahasa C** berbasis microlearning & gamifikasi untuk siswa SMK PPLG Fase E.
Tugas Kelompok 2 — IK300 Mobile Programming, Pendidikan Ilmu Komputer 5A, UPI.

**Stack:** React Native (Expo SDK 57 + TypeScript) · Expo Router (Stack & Tabs) · NativeWind · Reanimated & Lottie · Zustand · MMKV & SecureStore · Supabase (Auth, PostgreSQL + RLS, Edge Functions, Storage) · EAS

---

## 1. Mulai cepat

```bash
npm install
cp .env.example .env          # biarkan EXPO_PUBLIC_DATA_MODE=local dulu
npx expo start                # tekan "a" untuk membuka di emulator Android
```

> **Expo Go vs development build.** MMKV adalah modul native, jadi tidak tersedia di Expo Go.
> Di Expo Go aplikasi tetap jalan, tapi data hanya disimpan di memori (hilang saat app ditutup).
> Untuk penyimpanan permanen pakai development build: `npm run android:dev` (butuh Android Studio + emulator).

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run typecheck` | Cek TypeScript |
| `npm run validate:content` | Cek isi JSON materi & soal |
| `npm run seed:content` | Upload konten JSON ke Supabase (butuh service key) |
| `npm run seed:sql` | Buat `supabase/seed.sql` dari konten JSON (untuk SQL Editor) |
| `npx eas-cli build -p android --profile preview` | Build APK untuk uji coba/demo |

## 2. Mode data

`EXPO_PUBLIC_DATA_MODE` di `.env`:

- **`local`** (default) — konten dibaca dari `src/content/*.json`, jawaban diperiksa di perangkat, akun & progres disimpan lokal. Tim front end bisa bekerja **tanpa menunggu backend**.
- **`remote`** — konten & progres dari Supabase, jawaban diperiksa Edge Function `check-answer` (kunci jawaban tidak pernah dikirim ke HP). Dipakai untuk build final.

## 3. Struktur folder

```
src/
├── app/                         # Rute Expo Router (1 file = 1 layar)
│   ├── _layout.tsx              # Root Stack
│   ├── index.tsx                # Splash Screen
│   ├── (auth)/                  # login · register · forgot-password
│   ├── (tabs)/                  # Bottom nav: index (Home/Learning Path) · materi · progress
│   ├── level/[levelId].tsx      # Pop-up Detail Level
│   ├── lesson/[levelId]/        # learn (microlearning) → challenge → complete
│   ├── streak.tsx               # "Tantangan diterima!"
│   ├── hearts-empty.tsx         # Heart habis + countdown 5 menit
│   ├── profile.tsx              # Profil Saya
│   └── review/[levelId].tsx     # Review Materi
├── components/
│   ├── ui/                      # Button, TextField, Chip, ProgressBar, Mascot, ...
│   ├── learning/                # CodeBlock, InfoBox, LessonHeader, LevelNode
│   └── challenge/               # MultipleChoice, FillCode, ArrangeCode, CodeSimulator, FeedbackSheet
├── content/                     # ✏️ KONTEN (JSON) — lihat bagian 5
├── constants/                   # gamification.ts (aturan XP/heart), theme.ts
├── hooks/                       # useModule, useLearningPath, useHeartTimer
├── lib/                         # supabase client, storage (MMKV), config, date
├── services/                    # authService, contentService, challengeService,
│                                #   progressService, gamificationRules
├── stores/                      # Zustand: authStore, progressStore, heartStore
└── types/                       # Tipe konten & user
supabase/
├── migrations/                  # Skema DB sesuai ERD + RLS
└── functions/                   # Edge Functions: check-answer, complete-level
scripts/                         # validate-content.js, seed-content.js, build-seed-sql.js
```

## 4. Peta user flow → layar

| User flow (proposal) | Layar / file |
|---|---|
| Splash → sudah punya akun? | `app/index.tsx` |
| Autentikasi (registrasi, login, lupa sandi, foto profil) | `app/(auth)/*` · `services/authService.ts` |
| Home / Learning Path, level terkunci/terbuka | `app/(tabs)/index.tsx` · `hooks/useLearningPath.ts` |
| Detail Level → Mulai Belajar | `app/level/[levelId].tsx` |
| Microlearning (konsep → contoh → lanjut) | `app/lesson/[levelId]/learn.tsx` |
| Interactive Challenge → Feedback/Remedial → Heart | `app/lesson/[levelId]/challenge.tsx` · `services/challengeService.ts` |
| Heart habis → tunggu 5 menit | `app/hearts-empty.tsx` · `stores/heartStore.ts` |
| Pelajaran Selesai → progress & level berikutnya | `app/lesson/[levelId]/complete.tsx` |
| Streak | `app/streak.tsx` |
| Profil & Pencapaian | `app/profile.tsx` |
| Review Materi | `app/(tabs)/materi.tsx` · `app/review/[levelId].tsx` |

## 5. Menulis konten (materi & soal)

Semua file level **sudah dibuat tapi masih kosong**: `src/content/levels/level-1-…json` s.d. `level-7-…json`.
Isi array `materials` dan `challenges`. Contoh kosong tiap bentuk ada di `src/content/_templates/`.
VS Code akan memberi autocomplete & peringatan otomatis karena tiap file menunjuk ke `src/content/schema/level.schema.json`.

Target per level: **3 materi + 5 soal**. Jalankan `npm run validate:content` sebelum commit.

**Materi** (`materials[]`)
```jsonc
{
  "id": "L1-M1",                // unik di seluruh konten
  "order": 1,
  "title": "Kondisi: Benar atau Salah",
  "paragraphs": ["Di bahasa C, kondisi **benar** bernilai `1`."],  // `kode` dan **tebal** didukung
  "code": { "filename": "main.c", "source": "int hujan = 1;\nprintf(\"%d\\n\", 5 > 3);" },
  "realExample": "Jika hujan, maka bawa payung.",   // kotak "Contoh Nyata" (boleh null)
  "note": null                                      // kotak "Catatan" (boleh null)
}
```

**Soal** (`challenges[]`) — `type`:

| type | Field khusus | Jawaban (`answer`) |
|---|---|---|
| `multiple_choice` | `options: [{id:"A", text}]`, `code` (opsional) | id opsi, mis. `"A"` |
| `fill_code` | `code.source` berisi `___`, `options: ["==","=","!=",">"]` | token, mis. `"=="` |
| `arrange_code` *(fitur pendukung)* | `fragments: [{id, text}]` | urutan id, mis. `["f2","f1","f3"]` |
| `run_code` *(fitur pendukung)* | `starterCode` | `expectedOutput` (output printf) |

Semua soal juga punya `prompt`, `feedbackCorrect` (Bagus Sekali!), `feedbackWrong` (remedial Hampir Sampai!), `hint`, `xp` (`null` = 10 XP).

Achievement ditulis di `src/content/achievements.json` (template di `_templates/achievement.template.json`).
Menambah level baru? Buat file JSON baru lalu daftarkan di `src/content/index.ts`.

## 6. Aturan gamifikasi

Di `src/constants/gamification.ts` (dan salinannya untuk server di `supabase/functions/_shared/rules.ts` — ubah bersamaan):

- 5 heart, −1 tiap jawaban salah, tidak pernah negatif; habis → pulih penuh setelah **5 menit** (dihitung dari timestamp, jadi tetap jalan walau app ditutup)
- +10 XP per soal benar (tidak dihitung ganda), bonus level +20 XP (sekali)
- Target harian 50 XP, streak harian, Tantangan 5 Hari (+200 XP)

## 7. Menyambungkan Supabase

<<<<<<< Updated upstream
1. Buat project di [supabase.com](https://supabase.com). Biarkan **Anonymous sign-ins** nonaktif (Auth → Providers) — isi app hanya untuk akun yang terdaftar & login.
2. Jalankan **semua** file di `supabase/migrations/` **berurutan** di SQL Editor (`20261015000000_init.sql`, `20261108000000_streak_duolingo.sql`, `20261108000100_kunci_kolom_pengguna.sql`, `20261108000200_avatar_storage.sql` → bucket foto profil), atau `npx supabase db push`.
3. Deploy fungsi: `npx supabase functions deploy check-answer` dan `complete-level`.
4. Masukkan materi, soal, dan achievement ke database. Pilih salah satu:
   - **Tanpa service key (paling mudah):** buka `supabase/seed.sql`, salin seluruh isinya, lalu Run di SQL Editor. File ini sudah berisi 7 level × 3 materi × 5 soal.
   - **Lewat skrip:** isi `.env` (URL + anon key), lalu `SUPABASE_SERVICE_ROLE_KEY=... npm run seed:content` (service key **jangan** di-commit).
5. Ganti `EXPO_PUBLIC_DATA_MODE=remote`.
=======
1. Buat project di [supabase.com](https://supabase.com), lalu buka **Authentication → Providers** dan aktifkan Email. Aktifkan **Anonymous sign-ins** juga jika fitur Siswa Tamu akan dipakai.
2. Jalankan kedua file di `supabase/migrations/` melalui SQL Editor secara berurutan (atau `npx supabase db push`). Trigger akan membuat baris `pengguna` dan `gamifikasi_pengguna` setiap akun Auth didaftarkan.
3. Isi `.env` dengan **Project URL** dan **anon/publishable key** dari **Project Settings → API Keys**. Jangan masukkan `service_role` key ke `EXPO_PUBLIC_*` atau aplikasi mobile.
4. Atur `EXPO_PUBLIC_DATA_MODE=remote`, lalu restart Expo (`npx expo start -c`). Registrasi/login menggunakan Supabase Auth; profil disimpan di PostgreSQL `public.pengguna`. Jika konfirmasi email aktif, verifikasi email terlebih dahulu sebelum login.
5. Untuk memakai seluruh fitur konten/progres remote, deploy fungsi: `npx supabase functions deploy check-answer` dan `npx supabase functions deploy complete-level`. Isi `SUPABASE_SERVICE_ROLE_KEY` hanya saat menjalankan `npm run seed:content` secara lokal; jangan di-commit.

Jika konfigurasi Supabase belum lengkap, aplikasi akan menampilkan pesan konfigurasi saat mode `remote` dipakai. Untuk pengembangan UI tanpa koneksi database, biarkan `EXPO_PUBLIC_DATA_MODE=local`.
>>>>>>> Stashed changes

Setelah mengubah JSON di `src/content/`, jalankan `npm run validate:content` lalu `npm run seed:sql` untuk membuat ulang `supabase/seed.sql`, kemudian Run lagi di SQL Editor. Seed aman dijalankan berulang: data lama diperbarui, dan materi/soal yang dihapus dari JSON ikut terhapus di database.

## 8. Pembagian tugas (sesuai proposal)

| Anggota | Peran | Mulai dari |
|---|---|---|
| Anggia Dhini Hanifa | Front End 2 (Akun & Navigasi) | `app/(auth)`, `app/(tabs)`, `app/profile.tsx`, `app/streak.tsx`, `tailwind.config.js` (design system) |
| Bhismart Sopian Sihombing | Konten Materi & Soal, QA | `src/content/levels/*.json`, `achievements.json` |
| Muhammad Iqbal Al-Ayyasy | Backend 1 (Data & Akun) | `supabase/migrations`, `services/authService.ts`, `contentService.ts`, `progressService.ts`, `scripts/seed-content.js` |
| Nopsandi Natanael | Backend 2 (Gamifikasi) | `constants/gamification.ts`, `services/gamificationRules.ts`, `supabase/functions/*` |
| Syifa Aleyda Nur Fauziah | Front End 1 (Pembelajaran) | `app/level`, `app/lesson`, `app/hearts-empty.tsx`, `components/learning`, `components/challenge`, aset maskot |

Cari `TODO(` di kode untuk pekerjaan yang sudah ditandai per peran.
