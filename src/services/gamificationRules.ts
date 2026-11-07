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
  XP_PER_CHALLENGE,
} from '@/constants/gamification';
import { daysBetween, todayKey } from '@/lib/date';
import type { AchievementDef } from '@/types/content';
import type { Gamification, LevelProgress } from '@/types/user';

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
  const today = todayKey(now);
  const dailyXp = g.lastActiveDate === today ? g.dailyXp : 0;
  return { ...g, totalXp: g.totalXp + xp, dailyXp: dailyXp + xp, lastActiveDate: today };
}

/**
 * Streak ala Duolingo — dipanggil setiap kali sebuah pelajaran (level) selesai, termasuk mengulang level.
 * - Sudah diperpanjang hari ini → tidak berubah (maksimal +1 per hari).
 * - Terakhir diperpanjang kemarin → +1.
 * - Lebih lama dari kemarin (ada hari yang terlewat) atau belum pernah → mulai lagi dari 1.
 */
export function extendStreak(g: Gamification, now = new Date()): Gamification {
  const today = todayKey(now);
  const last = g.streakDate;
  if (last === today) return g;
  const currentStreak = last && daysBetween(last, today) === 1 ? effectiveStreak(g, now) + 1 : 1;
  return { ...g, currentStreak, bestStreak: Math.max(g.bestStreak, currentStreak), streakDate: today };
}

/**
 * Streak yang ditampilkan: masih berlaku jika terakhir diperpanjang hari ini atau kemarin.
 * Melewatkan satu hari penuh → 0 (putus), walau angka lama masih tersimpan.
 * Data lama tanpa streakDate memakai lastActiveDate.
 */
export function effectiveStreak(g: Pick<Gamification, 'currentStreak' | 'streakDate' | 'lastActiveDate'>, now = new Date()): number {
  const last = g.streakDate === undefined ? g.lastActiveDate : g.streakDate;
  if (!last || g.currentStreak <= 0) return 0;
  return daysBetween(last, todayKey(now)) <= 1 ? g.currentStreak : 0;
}

/** Streak hari ini sudah aman (sudah menyelesaikan pelajaran hari ini)? Belum → api abu-abu. */
export function streakDoneToday(g: Pick<Gamification, 'streakDate'>, now = new Date()): boolean {
  return g.streakDate === todayKey(now);
}

export function xpForChallenge(xp: number | null | undefined): number {
  return xp ?? XP_PER_CHALLENGE;
}

export function dailyTargetReached(g: Gamification): boolean {
  return g.lastActiveDate === todayKey() && g.dailyXp >= DAILY_XP_TARGET;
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
