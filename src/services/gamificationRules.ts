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

/** Tambah XP + update streak & XP harian. */
export function applyXp(g: Gamification, xp: number, now = new Date()): Gamification {
  const today = todayKey(now);
  let { currentStreak, dailyXp } = g;
  if (g.lastActiveDate !== today) {
    dailyXp = 0;
    const gap = g.lastActiveDate ? daysBetween(g.lastActiveDate, today) : Infinity;
    currentStreak = gap === 1 ? currentStreak + 1 : 1;
  }
  return {
    ...g,
    totalXp: g.totalXp + xp,
    dailyXp: dailyXp + xp,
    currentStreak,
    bestStreak: Math.max(g.bestStreak, currentStreak),
    lastActiveDate: today,
  };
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
          return g.currentStreak >= c.value;
        case 'perfect_level':
          return done.filter((p) => p.wrongCount === 0).length >= c.value;
        default:
          return false;
      }
    })
    .map((d) => d.id);
}
