export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  // Field profil tambahan yang dapat diedit user
  fullName?: string;
  school?: string;
  status?: string;
  hobby?: string;
}

/** Tabel GAMIFIKASI_PENGGUNA */
export interface Gamification {
  totalXp: number;
  hearts: number;
  /** ISO time saat heart terakhir habis / berkurang (dasar timer pemulihan). */
  heartLostAt: string | null;
  currentStreak: number;
  bestStreak: number;
  /** YYYY-MM-DD — hari terakhir ada aktivitas (dasar reset XP harian). */
  lastActiveDate: string | null;
  /** YYYY-MM-DD — hari terakhir streak diperpanjang (= menyelesaikan pelajaran). */
  streakDate: string | null;
  /** XP yang didapat hari ini (target harian). */
  dailyXp: number;
}

/** Tabel PROGRES_PENGGUNA */
export interface LevelProgress {
  levelId: number;
  completed: boolean;
  /** id soal yang sudah dijawab benar */
  solvedChallengeIds: string[];
  correctCount: number;
  wrongCount: number;
  completedAt: string | null;
}

export interface EvaluateResult {
  correct: boolean;
  feedback: string;
  xpGained: number;
  hearts: number;
  heartLostAt: string | null;
  /** Jawaban benar, hanya dikirim setelah siswa salah (untuk remedial). */
  correctAnswer?: string | string[];
  /** Total XP & streak terbaru setelah jawaban ini diproses. */
  totals: Pick<Gamification, 'totalXp' | 'dailyXp' | 'currentStreak' | 'bestStreak' | 'lastActiveDate' | 'streakDate'>;
}
