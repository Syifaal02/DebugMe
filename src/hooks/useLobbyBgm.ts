import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { useAudioStore } from '@/stores/audioStore';

// Pastikan file ini ada di folder assets/audio/
const LOBBY_BGM_SOURCE = require('../../assets/audio/lobby-bgm.mp3');

export function useLobbyBgm(active = true) {
  const isMuted = useAudioStore((s) => s.isMuted);
  const player = useAudioPlayer(LOBBY_BGM_SOURCE);

  useEffect(() => {
    player.loop = true;
    player.volume = 0.35; // Volume latar lembut agar tidak menutupi SFX
  }, [player]);

  // Putar atau jeda sesuai status active & mute
  useEffect(() => {
    if (active && !isMuted) {
      player.play();
    } else {
      player.pause();
    }
  }, [active, isMuted, player]);

  // Jeda musik otomatis saat aplikasi diminimize / layar terkunci
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && active && !isMuted) {
        player.play();
      } else {
        player.pause();
      }
    });
    return () => sub.remove();
  }, [active, isMuted, player]);
}