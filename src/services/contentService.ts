/**
 * Layanan data materi & soal (PIC: Backend 1).
 * - local : membaca src/content/*.json
 * - remote: membaca Supabase (view tantangan_soal_publik, tanpa kunci jawaban) + cache MMKV untuk offline.
 */
import { localAchievements, localModule } from '@/content';
import { DATA_MODE } from '@/lib/config';
import { getJSON, setJSON } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { AchievementDef, Challenge, Level, Material, Module } from '@/types/content';

const CACHE_KEY = 'debugme.contentCache';

/** Hapus kunci jawaban sebelum dipakai UI. */
export function stripAnswers(c: Challenge): Challenge {
  const { answer: _a, ...rest } = c as Challenge & { answer?: unknown; expectedOutput?: unknown };
  if (rest.type === 'run_code') {
    const { expectedOutput: _e, ...r } = rest as typeof rest & { expectedOutput?: unknown };
    return r as Challenge;
  }
  return rest as Challenge;
}

async function fetchRemoteModule(): Promise<Module> {
  const { data: mod, error } = await supabase
    .from('modul_belajar')
    .select('id_modul, judul_modul, deskripsi_modul')
    .order('urutan_modul')
    .limit(1)
    .single();
  if (error) {
    console.error('[DebugMe] Error modul_belajar:', error);
    throw error;
  }

  const { data: lvls, error: errLvls } = await supabase
    .from('tingkatan_level')
    .select('*')
    .eq('id_modul', mod.id_modul)
    .order('urutan_level');
  if (errLvls) {
    console.error('[DebugMe] Error tingkatan_level:', errLvls);
    throw errLvls;
  }
  const levelIds = (lvls ?? []).map((l) => l.id_level);

  const [{ data: mats, error: errMats }, { data: chals, error: errChals }] = await Promise.all([
    supabase.from('materi_microlearning').select('*').in('id_level', levelIds).order('urutan_materi'),
    supabase.from('tantangan_soal_publik').select('*').in('id_level', levelIds).order('urutan_soal'),
  ]);
  if (errMats) {
    console.error('[DebugMe] Error materi_microlearning:', errMats);
    throw errMats;
  }
  if (errChals) {
    console.error('[DebugMe] Error tantangan_soal_publik:', errChals);
    throw errChals;
  }

  const levels: Level[] = (lvls ?? []).map((l) => ({
    id: l.id_level,
    slug: l.slug,
    order: l.urutan_level,
    title: l.nama_level,
    description: l.deskripsi_level ?? '',
    keyConcepts: l.konsep_kunci ?? [],
    xpBonus: l.hadiah_xp,
    materials: (mats ?? [])
      .filter((m) => m.id_level === l.id_level)
      .map((m) => m.konten as Material),
    challenges: (chals ?? [])
      .filter((c) => c.id_level === l.id_level)
      .map((c) => c.konten as Challenge),
  }));

  return { id: mod.id_modul, title: mod.judul_modul, description: mod.deskripsi_modul ?? '', levels };
}

export const contentService = {
  async getLevels() {
    const { data, error } = await supabase
      .from('tingkatan_level')
      .select('*')
      .order('urutan_level', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getMaterials(levelId: number | string) {
    const { data, error } = await supabase
      .from('materi_microlearning')
      .select('*')
      .eq('id_level', Number(levelId))
      .order('urutan_materi', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getChallenges(levelId: number | string) {
    const { data, error } = await supabase
      .from('tantangan_soal_publik')
      .select('id_soal, id_level, tipe_soal, urutan_soal, konten')
      .eq('id_level', Number(levelId))
      .order('urutan_soal', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getModule(): Promise<Module> {
    if (DATA_MODE === 'local') {
      return { ...localModule, levels: localModule.levels.map((l) => ({ ...l, challenges: l.challenges.map(stripAnswers) })) };
    }
    try {
      const mod = await fetchRemoteModule();
      setJSON(CACHE_KEY, mod);
      return mod;
    } catch (e) {
      const cached = getJSON<Module>(CACHE_KEY);
      if (cached) return cached; // materi offline
      throw e;
    }
  },

  async getLevel(levelId: number): Promise<Level | undefined> {
    const mod = await this.getModule();
    return mod.levels.find((l) => l.id === levelId);
  },

  async getAchievements(): Promise<AchievementDef[]> {
    if (DATA_MODE === 'local') return localAchievements;
    const { data } = await supabase.from('lencana_pencapaian').select('*');
    return (data ?? []).map((d) => ({
      id: d.kode_lencana,
      title: d.judul_lencana,
      description: d.deskripsi_lencana ?? '',
      icon: d.ikon ?? 'trophy',
      condition: d.syarat_pembukaan,
    }));
  },
};