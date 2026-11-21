import { create } from 'zustand';
import { getJSON, setJSON } from '@/lib/storage';

const BGM_MUTED_KEY = 'debugme.bgmMuted';

interface AudioState {
  isMuted: boolean;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
}

export const useAudioStore = create<AudioState>()((set, get) => ({
  isMuted: getJSON<boolean>(BGM_MUTED_KEY) ?? false,
  toggleMute: () => {
    const next = !get().isMuted;
    setJSON(BGM_MUTED_KEY, next);
    set({ isMuted: next });
  },
  setMuted: (muted) => {
    setJSON(BGM_MUTED_KEY, muted);
    set({ isMuted: muted });
  },
}));