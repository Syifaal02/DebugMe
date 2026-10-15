/**
 * Struktur konten DebugMe.
 * Semua file di src/content/levels/*.json harus mengikuti tipe `Level` di bawah.
 * Lihat juga src/content/_templates/ untuk contoh kosong tiap bagian.
 */

export type ChallengeType = 'multiple_choice' | 'fill_code' | 'arrange_code' | 'run_code';

export interface CodeSnippet {
  /** Nama file yang tampil di header code block, mis. "main.c" */
  filename: string;
  /** Isi kode C. Gunakan \n untuk baris baru. */
  source: string;
}

/** Satu halaman microlearning (wireframe: "LEVEL 1 • MATERI 1/3") */
export interface Material {
  id: string;
  order: number;
  title: string;
  /** Paragraf penjelasan. Teks di antara `backtick` ditampilkan sebagai inline code. */
  paragraphs: string[];
  code: CodeSnippet | null;
  /** Kotak "Contoh Nyata" bersama maskot. */
  realExample: string | null;
  /** Kotak "Catatan". */
  note: string | null;
}

interface ChallengeBase {
  id: string;
  order: number;
  type: ChallengeType;
  /** Pertanyaan / instruksi soal. */
  prompt: string;
  /** Feedback saat benar ("Bagus Sekali!"). */
  feedbackCorrect: string;
  /** Feedback remedial saat salah ("Hampir Sampai!"): penjelasan kesalahan. */
  feedbackWrong: string;
  /** Petunjuk opsional. */
  hint: string | null;
  /** XP jika benar. Kosongkan (null) untuk memakai default XP_PER_CHALLENGE. */
  xp: number | null;
}

export interface ChoiceOption {
  id: string; // "A" | "B" | "C" | "D"
  text: string;
}

/** Pilihan Ganda */
export interface MultipleChoiceChallenge extends ChallengeBase {
  type: 'multiple_choice';
  code: CodeSnippet | null;
  options: ChoiceOption[];
  /** id opsi yang benar. TIDAK dikirim ke perangkat pada mode remote. */
  answer?: string;
}

/** Lengkapi Kode: tulis `___` (3 underscore) di `code.source` sebagai bagian yang dikosongkan. */
export interface FillCodeChallenge extends ChallengeBase {
  type: 'fill_code';
  code: CodeSnippet;
  /** Pilihan token, mis. ["==", "=", "!=", ">"] */
  options: string[];
  answer?: string;
}

/** Susun Potongan Kode (fitur pendukung, di luar MVP) */
export interface ArrangeCodeChallenge extends ChallengeBase {
  type: 'arrange_code';
  fragments: ChoiceOption[];
  /** Urutan id fragmen yang benar. */
  answer?: string[];
}

/** Simulasi / Jalankan Kode (fitur pendukung, di luar MVP) */
export interface RunCodeChallenge extends ChallengeBase {
  type: 'run_code';
  starterCode: CodeSnippet;
  /** Output printf yang diharapkan. */
  expectedOutput?: string;
}

export type Challenge =
  | MultipleChoiceChallenge
  | FillCodeChallenge
  | ArrangeCodeChallenge
  | RunCodeChallenge;

export interface Level {
  id: number;
  slug: string;
  order: number;
  title: string;
  description: string;
  /** Chip "KONSEP KUNCI" di pop-up detail level. */
  keyConcepts: string[];
  /** Bonus XP saat level selesai (wireframe: "+20 XP Bonus"). */
  xpBonus: number;
  materials: Material[];
  challenges: Challenge[];
}

export interface Module {
  id: number;
  title: string;
  description: string;
  levels: Level[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  /** Nama ikon Ionicons, mis. "trophy" */
  icon: string;
  /** Syarat terbuka. Diperiksa oleh Gamification Engine. */
  condition:
    | { type: 'levels_completed'; value: number }
    | { type: 'level_completed'; levelId: number }
    | { type: 'total_xp'; value: number }
    | { type: 'streak_days'; value: number }
    | { type: 'perfect_level'; value: number };
}
