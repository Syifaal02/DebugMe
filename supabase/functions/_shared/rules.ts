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
}

export function applyXp(g: GamRow, xp: number): GamRow {
  const today = todayKey();
  let streak = g.streak_saat_ini;
  let daily = g.xp_hari_ini;
  if (g.tanggal_aktif_terakhir !== today) {
    daily = 0;
    const gap = g.tanggal_aktif_terakhir ? daysBetween(g.tanggal_aktif_terakhir, today) : Infinity;
    streak = gap === 1 ? streak + 1 : 1;
  }
  return {
    total_xp: g.total_xp + xp,
    xp_hari_ini: daily + xp,
    streak_saat_ini: streak,
    rekor_streak_terbaik: Math.max(g.rekor_streak_terbaik, streak),
    tanggal_aktif_terakhir: today,
  };
}

export const toTotals = (g: GamRow) => ({
  totalXp: g.total_xp,
  dailyXp: g.xp_hari_ini,
  currentStreak: g.streak_saat_ini,
  bestStreak: g.rekor_streak_terbaik,
  lastActiveDate: g.tanggal_aktif_terakhir,
});
