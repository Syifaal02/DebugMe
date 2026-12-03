import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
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
import { colors } from '@/constants/theme';
import { useLevel } from '@/hooks/useModule';
import { todayKey } from '@/lib/date';
import { challengeService, type Answer } from '@/services/challengeService';
import { effectiveStreak } from '@/services/gamificationRules';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';
import type { Challenge } from '@/types/content';
import type { EvaluateResult } from '@/types/user';

const TYPE_LABEL: Record<Challenge['type'], { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  multiple_choice: { label: 'Pilihan Ganda', icon: 'help-circle-outline' },
  fill_code: { label: 'Lengkapi Kode', icon: 'flash-outline' },
  arrange_code: { label: 'Susun Kode', icon: 'git-merge-outline' },
  run_code: { label: 'Jalankan Kode', icon: 'play-outline' },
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

  const challenges = useMemo(() => [...(level?.challenges ?? [])].sort((a, b) => a.order - b.order), [level]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [result, setResult] = useState<EvaluateResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Gagal menyimpan penyelesaian level (mis. koneksi putus di soal terakhir) → tampilkan tombol simpan ulang. */
  const [finishError, setFinishError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);

  if (loading || !level) return <ActivityIndicator className="flex-1 bg-surface" color={colors.primary} />;
  const c = challenges[index];

  const finish = async () => {
    // Streak ala Duolingo: bertambah saat pelajaran PERTAMA hari ini selesai → tampilkan layar streak.
    const before = useProgressStore.getState();
    const fromStreak = effectiveStreak(before);
    const extendedBefore = before.streakDate === todayKey();
    setFinishing(true);
    setFinishError(null);
    try {
      await challengeService.completeLevel(level.id, level.xpBonus);
    } catch (e) {
      setFinishError(e instanceof Error ? e.message : 'Gagal menyimpan progres level.');
      setFinishing(false);
      return;
    }
    setFinishing(false);
    const extendedNow = !extendedBefore && useProgressStore.getState().streakDate === todayKey();
    router.replace({
      pathname: '/lesson/[levelId]/complete',
      params: { levelId: String(level.id), streak: extendedNow ? '1' : '0', from: String(fromStreak) },
    });
  };

  /** Jawaban salah → tutup feedback lalu buka materi level ini. Kembali dari materi = coba lagi soal yang sama. */
  const reviewMaterial = () => {
    setResult(null);
    setAnswer(null);
    router.push(`/review/${level.id}`);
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
      <Screen header={<LessonHeader progress={1} />} footer={<Button title="SELESAIKAN LEVEL" onPress={finish} loading={finishing} />}>
        <EmptyState title="Soal belum diisi" message={`Tambahkan soal di src/content/levels/ untuk level "${level.title}".`} />
      </Screen>
    );
  }

  if (finishError) {
    return (
      <Screen
        header={<LessonHeader progress={1} />}
        footer={<Button title="SIMPAN ULANG" icon="refresh" onPress={finish} loading={finishing} />}
      >
        <View className="flex-1 items-center justify-center px-2">
          <Ionicons name="cloud-offline-outline" size={56} color={colors.danger} />
          <Text className="mt-4 text-center font-body-bold text-xl text-ink">Progres belum tersimpan</Text>
          <Text className="mt-2 text-center font-body-md text-base text-ink-soft">
            Semua soal sudah kamu jawab benar, tapi penyelesaian level gagal disimpan. Periksa koneksi internet lalu coba lagi.
          </Text>
          <Text className="mt-3 text-center font-body text-xs text-ink-muted">{finishError}</Text>
        </View>
      </Screen>
    );
  }

  const t = TYPE_LABEL[c.type];
  const hasAnswer = Array.isArray(answer) ? answer.length > 0 : Boolean(answer);

  return (
    <View className="flex-1 bg-surface">
      <Screen
        scroll
        className="pt-5"
        header={<LessonHeader progress={index / challenges.length} />}
        footer={
          result ? null : (
            <Button title="PERIKSA JAWABAN" iconRight="arrow-forward" disabled={!hasAnswer || hearts <= 0} loading={checking} onPress={check} />
          )
        }
      >
        <Chip label={t.label} icon={t.icon} tone="sun" />
        <View className="mb-4 mt-3">
          <RichText className="font-body-bold text-[22px] leading-8 text-ink">{c.prompt}</RichText>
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
          <View className="mt-5 flex-row items-center gap-2 rounded-2xl bg-surface-low px-4 py-3">
            <Ionicons name="bulb-outline" size={16} color={colors.primary} />
            <Text className="flex-1 font-body-md text-[13px] text-ink-soft">{c.hint}</Text>
          </View>
        ) : null}
        {error ? <Text className="mt-4 font-body-md text-sm text-danger">{error}</Text> : null}
      </Screen>

      {result ? (
        <View className="absolute bottom-0 left-0 right-0">
          <FeedbackSheet result={result} onContinue={onContinue} onReview={reviewMaterial} />
        </View>
      ) : null}
    </View>
  );
}
