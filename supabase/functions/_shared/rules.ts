// Salinan aturan dari src/constants/gamification.ts & src/services/gamificationRules.ts.
// Ubah keduanya bersamaan! (PIC: Backend 2)
export const MAX_HEARTS = 5;
export const HEART_REFILL_MS = 5 * 60 * 1000;
export const XP_PER_CHALLENGE = 10;
export const DAILY_XP_TARGET = 50;
export const DEFAULT_LEVEL_BONUS_XP = 20;
export const STREAK_CHALLENGE_DAYS = 5;
export const STREAK_CHALLENGE_XP = 200;

export function todayKey(d = new Date()) {
  // Zona waktu siswa: WIB (UTC+7)
  const wib = new Date(d.getTime() + 7 * 3600_000);
  return wib.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  const dateA = a.slice(0, 10);
  const dateB = b.slice(0, 10);
  return Math.round((new Date(dateB).getTime() - new Date(dateA).getTime()) / 86_400_000);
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
  const lastActive = String(g.tanggal_aktif_terakhir ?? '').slice(0, 10);
  const daily = lastActive === today ? Number(g.xp_hari_ini ?? 0) : 0;
  return {
    ...g,
    total_xp: Number(g.total_xp ?? 0) + xp,
    xp_hari_ini: daily + xp,
    tanggal_aktif_terakhir: today,
  };
}

/** Streak masih berlaku jika terakhir diperpanjang hari ini atau kemarin. */
export function effectiveStreak(g: GamRow): number {
  const last = String(g.tanggal_streak_terakhir ?? '').slice(0, 10);
  if (!last || Number(g.streak_saat_ini ?? 0) <= 0) return 0;
  return daysBetween(last, todayKey()) <= 1 ? Number(g.streak_saat_ini) : 0;
}

/** Streak ala Duolingo: +1 sekali per hari saat pelajaran selesai, kembali ke 1 jika ada hari terlewat. */
export function extendStreak(g: GamRow): GamRow {
  const today = todayKey();
  const last = String(g.tanggal_streak_terakhir ?? '').slice(0, 10);
  if (last === today) return g;
  const streak = last && daysBetween(last, today) === 1 ? effectiveStreak(g) + 1 : 1;
  return {
    ...g,
    streak_saat_ini: streak,
    rekor_streak_terbaik: Math.max(Number(g.rekor_streak_terbaik ?? 0), streak),
    tanggal_streak_terakhir: today,
  };
}

/** Bonus Tantangan 5 Hari: +200 XP tepat saat streak baru diperpanjang menjadi 5 hari. */
export function streakChallengeBonus(prevStreakDate: string | null, g: GamRow): number {
  const before = String(prevStreakDate ?? '').slice(0, 10);
  const after = String(g.tanggal_streak_terakhir ?? '').slice(0, 10);
  return after !== before && Number(g.streak_saat_ini) === STREAK_CHALLENGE_DAYS ? STREAK_CHALLENGE_XP : 0;
}

export const toTotals = (g: GamRow) => {
  const lastActive = String(g.tanggal_aktif_terakhir ?? '').slice(0, 10);
  return {
    totalXp: Number(g.total_xp ?? 0),
    dailyXp: lastActive === todayKey() ? Number(g.xp_hari_ini ?? 0) : 0,
    currentStreak: Number(g.streak_saat_ini ?? 0),
    bestStreak: Number(g.rekor_streak_terbaik ?? 0),
    lastActiveDate: g.tanggal_aktif_terakhir ? lastActive : null,
    streakDate: g.tanggal_streak_terakhir ? String(g.tanggal_streak_terakhir).slice(0, 10) : null,
  };
};