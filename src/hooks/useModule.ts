import { useEffect, useState } from 'react';
import { contentService } from '@/services/contentService';
import type { Module } from '@/types/content';

/** Memuat modul + semua level (local JSON atau Supabase). */
export function useModule() {
  const [module, setModule] = useState<Module | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    contentService
      .getModule()
      .then(setModule)
      .catch((e) => setError(e instanceof Error ? e.message : 'Gagal memuat materi'));
  }, []);
  return { module, error, loading: !module && !error };
}

export function useLevel(levelId: number) {
  const { module, error, loading } = useModule();
  return { level: module?.levels.find((l) => l.id === levelId), module, error, loading };
}
