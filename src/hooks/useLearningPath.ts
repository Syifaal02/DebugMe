import { useMemo } from 'react';
import type { NodeState } from '@/components/learning/LevelNode';
import { isLevelUnlocked, useProgressStore } from '@/stores/progressStore';
import { useModule } from './useModule';

/** Learning Path Manager: status terkunci / aktif / selesai per level. */
export function useLearningPath() {
  const { module, loading, error } = useModule();
  const levels = useProgressStore((s) => s.levels);

  const nodes = useMemo(() => {
    if (!module) return [];
    const ids = module.levels.map((l) => l.id);
    return module.levels.map((level) => {
      const p = levels[level.id];
      const state: NodeState = p?.completed ? 'completed' : isLevelUnlocked(levels, ids, level.id) ? 'active' : 'locked';
      return { level, state, progress: p };
    });
  }, [module, levels]);

  const completedCount = nodes.filter((n) => n.state === 'completed').length;
  return {
    module,
    nodes,
    loading,
    error,
    completedCount,
    lockedCount: nodes.filter((n) => n.state === 'locked').length,
    percent: nodes.length ? Math.round((completedCount / nodes.length) * 100) : 0,
  };
}
