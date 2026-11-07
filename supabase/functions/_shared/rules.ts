// Salinan aturan dari src/constants/gamification.ts & src/services/gamificationRules.ts.
// Ubah keduanya bersamaan! (PIC: Backend 2)
export const MAX_HEARTS = 5;
export const HEART_REFILL_MS = 5 * 60 * 1000;
export const XP_PER_CHALLENGE = 10;

export function todayKey(d = new Date()) {
  // Zona waktu siswa: WIB (UTC+7)
  const wib = new Date(d.getTime() + 7 * 3600_000);
  return wib.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}

export function resolveHearts(hearts: number, lostAt: string | null, now = Date.now()) {
  if (hearts > 0 || !lostAt) return { hearts: Math.max(0, hearts), lostAt };
  if (now - new Date(lostAt).getTime() >= HEART_REFILL_MS) return { hearts: MAX_HEARTS, lostAt: null };
  return { hearts: 0, lostAt };
}

export interface GamRow {
  total_xp: number;
  xp_hari_ini: number;
  streak_saat_ini: number;
  rekor_streak_terbaik: number;
  tanggal_aktif_terakhir: string | null;
  tanggal_streak_terakhir: string | null;
}

/** Tambah XP + XP harian. Streak TIDAK berubah di sini (lihat extendStreak). */
export function applyXp(g: GamRow, xp: number): GamRow {
  const today = todayKey();
  const daily = g.tanggal_aktif_terakhir === today ? g.xp_hari_ini : 0;
  return { ...g, total_xp: g.total_xp + xp, xp_hari_ini: daily + xp, tanggal_aktif_terakhir: today };
}

/** Streak masih berlaku jika terakhir diperpanjang hari ini atau kemarin. */
export function effectiveStreak(g: GamRow): number {
  const last = g.tanggal_streak_terakhir;
  if (!last || g.streak_saat_ini <= 0) return 0;
  return daysBetween(last, todayKey()) <= 1 ? g.streak_saat_ini : 0;
}

/** Streak ala Duolingo: +1 sekali per hari saat pelajaran selesai, kembali ke 1 jika ada hari terlewat. */
export function extendStreak(g: GamRow): GamRow {
  const today = todayKey();
  const last = g.tanggal_streak_terakhir;
  if (last === today) return g;
  const streak = last && daysBetween(last, today) === 1 ? effectiveStreak(g) + 1 : 1;
  return { ...g, streak_saat_ini: streak, rekor_streak_terbaik: Math.max(g.rekor_streak_terbaik, streak), tanggal_streak_terakhir: today };
}

export const toTotals = (g: GamRow) => ({
  totalXp: g.total_xp,
  dailyXp: g.xp_hari_ini,
  currentStreak: g.streak_saat_ini,
  bestStreak: g.rekor_streak_terbaik,
  lastActiveDate: g.tanggal_aktif_terakhir,
  streakDate: g.tanggal_streak_terakhir,
});
