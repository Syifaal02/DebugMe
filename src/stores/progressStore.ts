import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';
import type { LevelProgress } from '@/types/user';

interface SessionStats {
  levelId: number;
  xpGained: number;
  correct: number;
  wrong: number;
}

interface ProgressState {
  totalXp: number;
  dailyXp: number;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  /** Hari terakhir streak diperpanjang (lihat extendStreak). */
  streakDate: string | null;
  levels: Record<number, LevelProgress>;
  achievements: string[];
  /** Statistik sesi belajar yang sedang berjalan (untuk layar Pelajaran Selesai). */
  session: SessionStats | null;

  startSession: (levelId: number) => void;
  recordAnswer: (levelId: number, challengeId: string, correct: boolean, xp: number) => void;
  completeLevel: (levelId: number, bonusXp: number) => void;
  setGamification: (
    g: Partial<Pick<ProgressState, 'totalXp' | 'dailyXp' | 'currentStreak' | 'bestStreak' | 'lastActiveDate' | 'streakDate'>>,
  ) => void;
  unlockAchievements: (ids: string[]) => void;
  hydrateFromServer: (data: Partial<ProgressState>) => void;
  reset: () => void;
}

const emptyLevel = (levelId: number): LevelProgress => ({
  levelId,
  completed: false,
  solvedChallengeIds: [],
  correctCount: 0,
  wrongCount: 0,
  completedAt: null,
});

const initial = {
  totalXp: 0,
  dailyXp: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  streakDate: null,
  levels: {},
  achievements: [],
  session: null,
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,
      startSession: (levelId) => set({ session: { levelId, xpGained: 0, correct: 0, wrong: 0 } }),
      recordAnswer: (levelId, challengeId, correct, xp) =>
        set((s) => {
          const lp = s.levels[levelId] ?? emptyLevel(levelId);
          const solved = correct && !lp.solvedChallengeIds.includes(challengeId);
          const next: LevelProgress = {
            ...lp,
            solvedChallengeIds: solved ? [...lp.solvedChallengeIds, challengeId] : lp.solvedChallengeIds,
            correctCount: lp.correctCount + (correct ? 1 : 0),
            wrongCount: lp.wrongCount + (correct ? 0 : 1),
          };
          const session = s.session && s.session.levelId === levelId
            ? {
                ...s.session,
                xpGained: s.session.xpGained + xp,
                correct: s.session.correct + (correct ? 1 : 0),
                wrong: s.session.wrong + (correct ? 0 : 1),
              }
            : s.session;
          return { levels: { ...s.levels, [levelId]: next }, session };
        }),
      completeLevel: (levelId, bonusXp) =>
        set((s) => {
          const lp = s.levels[levelId] ?? emptyLevel(levelId);
          const first = !lp.completed;
          return {
            levels: {
              ...s.levels,
              [levelId]: { ...lp, completed: true, completedAt: lp.completedAt ?? new Date().toISOString() },
            },
            session: s.session ? { ...s.session, xpGained: s.session.xpGained + (first ? bonusXp : 0) } : s.session,
          };
        }),
      setGamification: (g) => set(g),
      unlockAchievements: (ids) =>
        set((s) => ({ achievements: Array.from(new Set([...s.achievements, ...ids])) })),
      hydrateFromServer: (data) => set(data),
      reset: () => set(initial),
    }),
    { name: 'debugme.progress', storage: createJSONStorage(() => zustandStorage) },
  ),
);

/** Level terbuka jika level pertama, atau level sebelumnya sudah selesai. */
export function isLevelUnlocked(levels: Record<number, LevelProgress>, orderedIds: number[], levelId: number) {
  const idx = orderedIds.indexOf(levelId);
  if (idx <= 0) return true;
  return Boolean(levels[orderedIds[idx - 1]]?.completed);
}
