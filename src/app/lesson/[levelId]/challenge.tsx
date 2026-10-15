import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { ArrangeCode } from '@/components/challenge/ArrangeCode';
import { CodeSimulator } from '@/components/challenge/CodeSimulator';
import { FeedbackSheet } from '@/components/challenge/FeedbackSheet';
import { FillCode } from '@/components/challenge/FillCode';
import { MultipleChoice } from '@/components/challenge/MultipleChoice';
import { LessonHeader } from '@/components/learning/LessonHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { RichText } from '@/components/ui/RichText';
import { Screen } from '@/components/ui/Screen';
import { useLevel } from '@/hooks/useModule';
import { todayKey } from '@/lib/date';
import { challengeService, type Answer } from '@/services/challengeService';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';
import type { Challenge } from '@/types/content';
import type { EvaluateResult } from '@/types/user';

const TYPE_LABEL: Record<Challenge['type'], { label: string; icon: 'list' | 'flash' | 'git-merge' | 'play' }> = {
  multiple_choice: { label: 'Pilihan Ganda', icon: 'list' },
  fill_code: { label: 'Lengkapi Kode', icon: 'flash' },
  arrange_code: { label: 'Susun Kode', icon: 'git-merge' },
  run_code: { label: 'Jalankan Kode', icon: 'play' },
};

/**
 * Interactive Challenge + Instant Feedback + Remedial + Heart.
 * Benar → +XP → soal berikutnya. Salah → −1 heart + remedial → coba lagi soal yang sama.
 * Heart habis → layar hati habis (tunggu 5 menit). (PIC: Front End 1)
 */
export default function ChallengeScreen() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const id = Number(levelId);
  const { level, loading } = useLevel(id);
  const hearts = useHeartStore((s) => s.hearts);
  const streakDateBefore = useRef(useProgressStore.getState().lastActiveDate);

  const challenges = useMemo(() => [...(level?.challenges ?? [])].sort((a, b) => a.order - b.order), [level]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [result, setResult] = useState<EvaluateResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading || !level) return <ActivityIndicator className="flex-1 bg-sky" color="#0F0069" />;
  const c = challenges[index];

  const finish = async () => {
    await challengeService.completeLevel(level.id, level.xpBonus);
    const firstActivityToday = streakDateBefore.current !== todayKey();
    router.replace({ pathname: '/lesson/[levelId]/complete', params: { levelId: String(level.id), streak: firstActivityToday ? '1' : '0' } });
  };

  const check = async () => {
    if (!c || answer === null) return;
    if (useHeartStore.getState().hearts <= 0) return router.push('/hearts-empty');
    setChecking(true);
    setError(null);
    try {
      setResult(await challengeService.submit(level.id, c.id, answer));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Gagal memeriksa jawaban';
      if (msg === 'HEARTS_EMPTY') router.push('/hearts-empty');
      else setError(msg);
    } finally {
      setChecking(false);
    }
  };

  const onContinue = () => {
    const r = result;
    setResult(null);
    setAnswer(null);
    if (!r) return;
    if (r.correct) {
      if (index >= challenges.length - 1) finish();
      else setIndex((i) => i + 1);
    } else if (r.hearts <= 0) {
      router.push('/hearts-empty'); // coba lagi setelah heart pulih
    }
  };

  if (!c) {
    return (
      <Screen footer={<Button title="SELESAIKAN LEVEL" onPress={finish} />}>
        <LessonHeader progress={1} />
        <EmptyState title="Soal belum diisi" message={`Tambahkan soal di src/content/levels/ untuk level "${level.title}".`} />
      </Screen>
    );
  }

  const t = TYPE_LABEL[c.type];
  const hasAnswer = Array.isArray(answer) ? answer.length > 0 : Boolean(answer);

  return (
    <View className="flex-1 bg-sky">
      <Screen
        scroll
        footer={
          result ? null : (
            <Button title="PERIKSA JAWABAN" iconRight="arrow-forward" disabled={!hasAnswer || hearts <= 0} loading={checking} onPress={check} />
          )
        }
      >
        <LessonHeader progress={index / challenges.length} />
        <Chip label={t.label} icon={t.icon} tone="accent" />
        <View className="mb-3 mt-3">
          <RichText className="font-body-bold text-lg text-night">{c.prompt}</RichText>
        </View>

        {c.type === 'multiple_choice' ? (
          <MultipleChoice challenge={c} value={(answer as string) ?? null} onChange={setAnswer} disabled={!!result} />
        ) : null}
        {c.type === 'fill_code' ? (
          <FillCode challenge={c} value={(answer as string) ?? null} onChange={setAnswer} disabled={!!result} />
        ) : null}
        {c.type === 'arrange_code' ? (
          <ArrangeCode challenge={c} value={(answer as string[]) ?? []} onChange={setAnswer} disabled={!!result} />
        ) : null}
        {c.type === 'run_code' ? (
          <CodeSimulator initialCode={c.starterCode.source} onOutput={setAnswer} disabled={!!result} />
        ) : null}

        {c.hint && !result ? (
          <View className="mt-4 rounded-xl border border-white/70 bg-white/60 px-3 py-2">
            <Text className="font-body text-xs text-night">💡 {c.hint}</Text>
          </View>
        ) : null}
        {error ? <Text className="mt-4 font-body text-sm text-danger">{error}</Text> : null}
      </Screen>

      {result ? (
        <View className="absolute bottom-0 left-0 right-0">
          <FeedbackSheet result={result} onContinue={onContinue} continueLabel={result.correct ? 'LANJUTKAN' : 'COBA LAGI'} />
        </View>
      ) : null}
    </View>
  );
}
