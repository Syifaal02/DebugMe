/**
 * Aturan gamifikasi DebugMe (PIC: Backend 2 – Gamifikasi).
 * Nilai yang sama juga dipakai di supabase/functions/_shared/rules.ts — ubah keduanya bersamaan.
 */
export const MAX_HEARTS = 5;
/** Heart pulih penuh 5 menit setelah habis (berdasarkan waktu server). */
export const HEART_REFILL_MS = 5 * 60 * 1000;
export const XP_PER_CHALLENGE = 10;
export const DAILY_XP_TARGET = 50;
export const DEFAULT_LEVEL_BONUS_XP = 20;
/** Jumlah materi & soal per level (Target UAS: 3 materi + 5 soal). */
export const MATERIALS_PER_LEVEL = 3;
export const CHALLENGES_PER_LEVEL = 5;
export const STREAK_CHALLENGE_DAYS = 5;
export const STREAK_CHALLENGE_XP = 200;
