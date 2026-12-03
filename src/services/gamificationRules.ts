/**
 * Aturan gamifikasi murni (tanpa I/O) — Heart System Engine & Gamification Engine.
 * Dipakai oleh evaluator lokal (DATA_MODE=local). Versi server ada di
 * supabase/functions/_shared/rules.ts dan HARUS berperilaku sama.
 * PIC: Backend 2 (Gamifikasi).
 */
import {
  DAILY_XP_TARGET,
  HEART_REFILL_MS,
  MAX_HEARTS,
  STREAK_CHALLENGE_DAYS,
  STREAK_CHALLENGE_XP,
  XP_PER_CHALLENGE,
} from '@/constants/gamification';
import { daysBetween } from '@/lib/date';
import type { AchievementDef } from '@/types/content';
import type { Gamification, LevelProgress } from '@/types/user';

/** Kunci tanggal harian dalam zona waktu WIB (UTC+7), identik dengan _shared/rules.ts di server. */
export function wibTodayKey(d = new Date()): string {
  const wib = new Date(d.getTime() + 7 * 3600_000);
  return wib.toISOString().slice(0, 10);
}

function normalizeDateKey(val: string | null | undefined): string {
  return String(val ?? '').slice(0, 10);
}

export const initialGamification = (): Gamification => ({
  totalXp: 0,
  hearts: MAX_HEARTS,
  heartLostAt: null,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  streakDate: null,
  dailyXp: 0,
});

/** Heart pulih penuh jika sudah lewat HEART_REFILL_MS sejak habis. Heart tidak pernah negatif. */
export function resolveHearts(
  g: Pick<Gamification, 'hearts' | 'heartLostAt'>,
  now = Date.now(),
): Pick<Gamification, 'hearts' | 'heartLostAt'> {
  if (g.hearts > 0 || !g.heartLostAt) return { hearts: Math.max(0, g.hearts), heartLostAt: g.heartLostAt };
  const elapsed = now - new Date(g.heartLostAt).getTime();
  if (elapsed >= HEART_REFILL_MS) return { hearts: MAX_HEARTS, heartLostAt: null };
  return { hearts: 0, heartLostAt: g.heartLostAt };
}

/** Sisa waktu (ms) sampai heart pulih. 0 jika heart masih tersedia. */
export function msUntilRefill(g: Pick<Gamification, 'hearts' | 'heartLostAt'>, now = Date.now()): number {
  if (g.hearts > 0 || !g.heartLostAt) return 0;
  return Math.max(0, new Date(g.heartLostAt).getTime() + HEART_REFILL_MS - now);
}

export function applyWrongAnswer(g: Gamification, now = Date.now()): Gamification {
  const { hearts } = resolveHearts(g, now);
  const next = Math.max(0, hearts - 1);
  return { ...g, hearts: next, heartLostAt: next === 0 ? new Date(now).toISOString() : g.heartLostAt };
}

/** Tambah XP + XP harian (reset tiap hari baru). Streak TIDAK berubah di sini — lihat extendStreak. */
export function applyXp(g: Gamification, xp: number, now = new Date()): Gamification {
  const today = wibTodayKey(now);
  const dailyXp = normalizeDateKey(g.lastActiveDate) === today ? g.dailyXp : 0;
  return { ...g, totalXp: g.totalXp + xp, dailyXp: dailyXp + xp, lastActiveDate: today };
}

/**
 * Streak ala Duolingo — dipanggil setiap kali sebuah pelajaran (level) selesai, termasuk mengulang level.
 * - Sudah diperpanjang hari ini → tidak berubah (maksimal +1 per hari).
 * - Terakhir diperpanjang kemarin → +1.
 * - Lebih lama dari kemarin (ada hari yang terlewat) atau belum pernah → mulai lagi dari 1.
 */
export function extendStreak(g: Gamification, now = new Date()): Gamification {
  const today = wibTodayKey(now);
  const last = normalizeDateKey(g.streakDate);
  if (last === today) return g;
  const currentStreak = last && daysBetween(last, today) === 1 ? effectiveStreak(g, now) + 1 : 1;
  return { ...g, currentStreak, bestStreak: Math.max(g.bestStreak, currentStreak), streakDate: today };
}

/**
 * Bonus Tantangan 5 Hari: +200 XP tepat saat streak baru saja diperpanjang menjadi 5 hari.
 * `before` = data sebelum extendStreak, `after` = sesudahnya. Identik dengan _shared/rules.ts.
 */
export function streakChallengeBonus(
  before: Pick<Gamification, 'streakDate'>,
  after: Pick<Gamification, 'streakDate' | 'currentStreak'>,
): number {
  const extendedNow = normalizeDateKey(after.streakDate) !== normalizeDateKey(before.streakDate);
  return extendedNow && after.currentStreak === STREAK_CHALLENGE_DAYS ? STREAK_CHALLENGE_XP : 0;
}

/**
 * Streak yang ditampilkan: masih berlaku jika terakhir diperpanjang hari ini atau kemarin.
 * Melewatkan satu hari penuh → 0 (putus), walau angka lama masih tersimpan.
 * Data lama tanpa streakDate memakai lastActiveDate.
 */
export function effectiveStreak(
  g: Pick<Gamification, 'currentStreak' | 'streakDate' | 'lastActiveDate'>,
  now = new Date(),
): number {
  const rawLast = g.streakDate === undefined ? g.lastActiveDate : g.streakDate;
  const last = normalizeDateKey(rawLast);
  if (!last || g.currentStreak <= 0) return 0;
  return daysBetween(last, wibTodayKey(now)) <= 1 ? g.currentStreak : 0;
}

/** Streak hari ini sudah aman (sudah menyelesaikan pelajaran hari ini)? Belum → api abu-abu. */
export function streakDoneToday(g: Pick<Gamification, 'streakDate'>, now = new Date()): boolean {
  return normalizeDateKey(g.streakDate) === wibTodayKey(now);
}

export function xpForChallenge(xp: number | null | undefined): number {
  return xp ?? XP_PER_CHALLENGE;
}

export function dailyTargetReached(g: Gamification): boolean {
  return normalizeDateKey(g.lastActiveDate) === wibTodayKey() && g.dailyXp >= DAILY_XP_TARGET;
}

export function accuracy(p: Pick<LevelProgress, 'correctCount' | 'wrongCount'>): number {
  const total = p.correctCount + p.wrongCount;
  return total === 0 ? 0 : Math.round((p.correctCount / total) * 100);
}

/** Kembalikan id achievement yang BARU terbuka. */
export function checkAchievements(
  defs: AchievementDef[],
  unlocked: string[],
  g: Gamification,
  progress: Record<number, LevelProgress>,
): string[] {
  const done = Object.values(progress).filter((p) => p.completed);
  return defs
    .filter((d) => !unlocked.includes(d.id))
    .filter((d) => {
      const c = d.condition;
      switch (c.type) {
        case 'levels_completed':
          return done.length >= c.value;
        case 'level_completed':
          return Boolean(progress[c.levelId]?.completed);
        case 'total_xp':
          return g.totalXp >= c.value;
        case 'streak_days':
          return effectiveStreak(g) >= c.value;
        case 'perfect_level':
          return done.filter((p) => p.wrongCount === 0).length >= c.value;
        default:
          return false;
      }
    })
    .map((d) => d.id);
}

/** Statistik terstruktur untuk layar Profil. */
export function computeProfileStats(
  g: Pick<Gamification, 'totalXp' | 'dailyXp' | 'currentStreak' | 'bestStreak' | 'lastActiveDate' | 'streakDate'>,
  levels: Record<number, LevelProgress>,
  totalLevelsCount: number,
  unlockedAchievementsCount: number,
) {
  const allProgress = Object.values(levels);
  const completedLevels = allProgress.filter((p) => p.completed).length;
  const totalCorrect = allProgress.reduce((sum, p) => sum + p.correctCount, 0);
  const totalWrong = allProgress.reduce((sum, p) => sum + p.wrongCount, 0);
  const totalAttempts = totalCorrect + totalWrong;
  const overallAccuracy = totalAttempts === 0 ? 0 : Math.round((totalCorrect / totalAttempts) * 100);
  const todayXp = normalizeDateKey(g.lastActiveDate) === wibTodayKey() ? g.dailyXp : 0;

  return {
    totalXp: g.totalXp,
    todayXp,
    dailyTarget: DAILY_XP_TARGET,
    dailyProgressPercent: Math.min(100, Math.round((todayXp / DAILY_XP_TARGET) * 100)),
    dailyTargetReached: todayXp >= DAILY_XP_TARGET,
    currentStreak: effectiveStreak(g),
    bestStreak: g.bestStreak,
    streakDoneToday: streakDoneToday(g),
    completedLevels,
    totalLevels: totalLevelsCount,
    overallAccuracy,
    totalCorrect,
    totalWrong,
    unlockedAchievementsCount,
  };
}

/** Statistik terstruktur untuk layar Pelajaran Selesai (Complete). */
export function computeLessonCompleteStats(
  session: { xpGained: number; correct: number; wrong: number } | null,
  g: Pick<Gamification, 'dailyXp' | 'lastActiveDate' | 'currentStreak' | 'streakDate'>,
) {
  const correct = session?.correct ?? 0;
  const wrong = session?.wrong ?? 0;
  const total = correct + wrong;
  const sessionAccuracy = total === 0 ? 100 : Math.round((correct / total) * 100);
  const todayXp = normalizeDateKey(g.lastActiveDate) === wibTodayKey() ? g.dailyXp : 0;

  return {
    xpGained: session?.xpGained ?? 0,
    correct,
    wrong,
    accuracy: sessionAccuracy,
    isPerfect: wrong === 0 && correct > 0,
    todayXp,
    dailyTarget: DAILY_XP_TARGET,
    dailyTargetReached: todayXp >= DAILY_XP_TARGET,
    currentStreak: effectiveStreak(g),
  };
}