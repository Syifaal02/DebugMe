/**
 * Registry konten lokal. Metro butuh import statis, jadi setiap file level
 * didaftarkan di sini. Tambah level baru? Import & masukkan ke array `levels`.
 */
import type { AchievementDef, Level, Module } from '@/types/content';
import moduleMeta from './module.json';
import achievementsJson from './achievements.json';

import level1 from './levels/level-1-kondisi-nilai-logika.json';
import level2 from './levels/level-2-if-sederhana.json';
import level3 from './levels/level-3-if-else.json';
import level4 from './levels/level-4-else-if.json';
import level5 from './levels/level-5-operator-logika.json';
import level6 from './levels/level-6-nested-if.json';
import level7 from './levels/level-7-final-challenge.json';

export const localLevels: Level[] = (
  [level1, level2, level3, level4, level5, level6, level7] as unknown as Level[]
).sort((a, b) => a.order - b.order);

export const localModule: Module = {
  id: moduleMeta.id,
  title: moduleMeta.title,
  description: moduleMeta.description,
  levels: localLevels,
};

export const localAchievements = achievementsJson.achievements as unknown as AchievementDef[];
