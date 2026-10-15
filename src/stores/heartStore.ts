import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_HEARTS } from '@/constants/gamification';
import { zustandStorage } from '@/lib/storage';
import { msUntilRefill, resolveHearts } from '@/services/gamificationRules';

interface HeartState {
  hearts: number;
  heartLostAt: string | null;
  /** Hitung ulang pemulihan heart (panggil saat layar fokus / tiap detik di layar hati habis). */
  refresh: () => void;
  /** Set dari hasil Edge Function / evaluator lokal (sumber kebenaran). */
  setHearts: (hearts: number, heartLostAt: string | null) => void;
  msUntilRefill: () => number;
  reset: () => void;
}

export const useHeartStore = create<HeartState>()(
  persist(
    (set, get) => ({
      hearts: MAX_HEARTS,
      heartLostAt: null,
      refresh: () => {
        const next = resolveHearts(get());
        if (next.hearts !== get().hearts) set(next);
      },
      setHearts: (hearts, heartLostAt) => set({ hearts: Math.max(0, hearts), heartLostAt }),
      msUntilRefill: () => msUntilRefill(get()),
      reset: () => set({ hearts: MAX_HEARTS, heartLostAt: null }),
    }),
    { name: 'debugme.hearts', storage: createJSONStorage(() => zustandStorage) },
  ),
);
