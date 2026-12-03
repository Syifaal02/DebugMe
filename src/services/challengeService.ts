/**
 * Challenge Evaluator & Feedback Engine.
 * - local : memeriksa jawaban di perangkat memakai src/content/*.json (hanya untuk development)
 * - remote: memanggil Edge Function `check-answer` sehingga kunci jawaban tidak pernah dikirim ke perangkat.
 */
import { localAchievements, localLevels } from '@/content';
import { DATA_MODE } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';
import type { Challenge } from '@/types/content';
import type { EvaluateResult, Gamification } from '@/types/user';
import {
  applyWrongAnswer,
  applyXp,
  checkAchievements,
  extendStreak,
  resolveHearts,
  streakChallengeBonus,
  xpForChallenge,
} from './gamificationRules';

/** Tambahkan XP bonus streak ke statistik sesi (layar Pelajaran Selesai). */
function addSessionXp(xp: number) {
  if (!xp) return;
  useProgressStore.setState((s) => ({ session: s.session ? { ...s.session, xpGained: s.session.xpGained + xp } : s.session }));
}

export type Answer = string | string[];

function isCorrect(c: Challenge, answer: Answer): boolean {
  switch (c.type) {
    case 'multiple_choice':
    case 'fill_code':
      return typeof answer === 'string' && answer.trim() === (c.answer ?? '').trim();
    case 'arrange_code':
      return Array.isArray(answer) && JSON.stringify(answer) === JSON.stringify(c.answer ?? []);
    case 'run_code':
      return typeof answer === 'string' && answer.trim() === (c.expectedOutput ?? '').trim();
  }
}

function currentGamification(): Gamification {
  const h = useHeartStore.getState();
  const p = useProgressStore.getState();
  return {
    hearts: h.hearts,
    heartLostAt: h.heartLostAt,
    totalXp: p.totalXp,
    dailyXp: p.dailyXp,
    currentStreak: p.currentStreak,
    bestStreak: p.bestStreak,
    lastActiveDate: p.lastActiveDate,
    streakDate: p.streakDate,
  };
}

async function evaluateLocal(levelId: number, challengeId: string, answer: Answer): Promise<EvaluateResult> {
  const level = localLevels.find((l) => l.id === levelId);
  const challenge = level?.challenges.find((c) => c.id === challengeId);
  if (!challenge) throw new Error(`Soal ${challengeId} tidak ditemukan`);

  let g = currentGamification();
  g = { ...g, ...resolveHearts(g) };
  if (g.hearts <= 0) throw new Error('HEARTS_EMPTY');

  const correct = isCorrect(challenge, answer);
  const alreadySolved = useProgressStore.getState().levels[levelId]?.solvedChallengeIds.includes(challengeId);
  // XP tidak dicatat ganda untuk soal yang sudah pernah dijawab benar.
  const xp = correct && !alreadySolved ? xpForChallenge(challenge.xp) : 0;
  g = correct ? applyXp(g, xp) : applyWrongAnswer(g);

  return {
    correct,
    feedback: correct ? challenge.feedbackCorrect : challenge.feedbackWrong,
    xpGained: xp,
    hearts: g.hearts,
    heartLostAt: g.heartLostAt,
    correctAnswer: correct ? undefined : challenge.type === 'run_code' ? challenge.expectedOutput : challenge.answer,
    totals: {
      totalXp: g.totalXp,
      dailyXp: g.dailyXp,
      currentStreak: g.currentStreak,
      bestStreak: g.bestStreak,
      lastActiveDate: g.lastActiveDate,
      streakDate: g.streakDate,
    },
  };
}

async function evaluateRemote(levelId: number, challengeId: string, answer: Answer): Promise<EvaluateResult> {
  console.log('[DebugMe] Mengirim ke check-answer:', JSON.stringify({ levelId, challengeId, answer }));
  const { data, error } = await supabase.functions.invoke<EvaluateResult>('check-answer', {
    body: { levelId, challengeId, answer },
  });
  if (error || !data) {
    const detail = error && 'context' in error ? await (error.context as Response).text().catch(() => '') : '';
    console.error('[DebugMe] Respons error check-answer:', error?.message, detail);
    throw new Error(detail || error?.message || 'Gagal memeriksa jawaban');
  }
  console.log('[DebugMe] Respons dari check-answer:', JSON.stringify(data));
  return data;
}

export const challengeService = {
  /** Periksa jawaban lalu perbarui heartStore & progressStore. */
  async submit(levelId: number, challengeId: string, answer: Answer): Promise<EvaluateResult> {
    const res =
      DATA_MODE === 'remote'
        ? await evaluateRemote(levelId, challengeId, answer)
        : await evaluateLocal(levelId, challengeId, answer);

    useHeartStore.getState().setHearts(res.hearts, res.heartLostAt);
    const progress = useProgressStore.getState();
    progress.setGamification(res.totals);
    progress.recordAnswer(levelId, challengeId, res.correct, res.xpGained);
    return res;
  },

  /** Dipanggil saat semua soal di level selesai. */
  async completeLevel(levelId: number, bonusXp: number) {
    const progress = useProgressStore.getState();
    const firstTime = !progress.levels[levelId]?.completed;
    if (DATA_MODE === 'remote') {
      const { data, error } = await supabase.functions.invoke<{
        totals: EvaluateResult['totals'];
        newAchievements: string[];
        streakBonusXp?: number;
      }>(
        'complete-level',
        { body: { levelId } },
      );
      if (error || !data) {
        const detail = error && 'context' in error ? await (error.context as Response).text().catch(() => '') : '';
        console.error('[DebugMe] Error complete-level:', error?.message, detail);
        throw new Error(detail || error?.message || 'Gagal menyimpan progres level');
      }
      progress.completeLevel(levelId, firstTime ? bonusXp : 0);
      addSessionXp(data.streakBonusXp ?? 0);
      progress.setGamification(data.totals);
      progress.unlockAchievements(data.newAchievements);
      return data.newAchievements;
    }

    progress.completeLevel(levelId, bonusXp);
    // bonus XP hanya sekali, tetapi menyelesaikan pelajaran (termasuk mengulang) selalu memperpanjang streak
    let g = currentGamification();
    if (firstTime) g = applyXp(g, bonusXp);
    const beforeStreak = g;
    g = extendStreak(g);
    // Tantangan 5 Hari: +200 XP saat streak mencapai 5 hari
    const streakBonus = streakChallengeBonus(beforeStreak, g);
    if (streakBonus) g = applyXp(g, streakBonus);
    addSessionXp(streakBonus);
    progress.setGamification({
      totalXp: g.totalXp,
      dailyXp: g.dailyXp,
      currentStreak: g.currentStreak,
      bestStreak: g.bestStreak,
      lastActiveDate: g.lastActiveDate,
      streakDate: g.streakDate,
    });
    const s = useProgressStore.getState();
    const unlocked = checkAchievements(localAchievements, s.achievements, currentGamification(), s.levels);
    s.unlockAchievements(unlocked);
    return unlocked;
  },
};
