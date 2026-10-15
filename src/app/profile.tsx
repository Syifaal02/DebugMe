import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { MAX_HEARTS } from '@/constants/gamification';
import { useHeartTimer } from '@/hooks/useHeartTimer';
import { useLearningPath } from '@/hooks/useLearningPath';
import { formatCountdown } from '@/lib/date';
import { contentService } from '@/services/contentService';
import { progressService } from '@/services/progressService';
import { useAuthStore } from '@/stores/authStore';
import { useProgressStore } from '@/stores/progressStore';
import type { AchievementDef } from '@/types/content';

/** Profil Saya: total XP, heart, streak, level selesai, rekor, pencapaian. (PIC: Front End 2) */
export default function Profile() {
  const { user, signOut } = useAuthStore();
  const { totalXp, currentStreak, bestStreak, achievements } = useProgressStore();
  const { hearts, remaining } = useHeartTimer();
  const { nodes, completedCount } = useLearningPath();
  const [defs, setDefs] = useState<AchievementDef[]>([]);

  useEffect(() => {
    contentService.getAchievements().then(setDefs).catch(console.warn);
  }, []);

  const logout = async () => {
    await signOut();
    progressService.clearLocal();
    router.replace('/(auth)/login');
  };

  const joined = user ? new Date(user.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '';

  return (
    <Screen scroll tone="plain">
      <View className="flex-row items-center justify-between py-3">
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color="#14142B" />
        </Pressable>
        <Text className="text-base font-bold text-ink">Profil Saya</Text>
        <View className="w-6" />
      </View>

      <View className="items-center rounded-3xl bg-brand-light p-5">
        <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-brand-sky bg-white">
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} className="h-full w-full" />
          ) : (
            <Ionicons name="person" size={36} color="#0B4F7A" />
          )}
        </View>
        <Text className="mt-2 text-xl font-extrabold text-ink">{user?.username ?? 'Siswa'}</Text>
        <Text className="mt-1 rounded-full bg-white px-3 py-1 text-[11px] text-ink-soft">
          {user?.isGuest ? 'Siswa Tamu' : 'Siswa SMK PPLG'} • Pemula Percabangan
        </Text>
        {joined ? <Text className="mt-1 text-[11px] text-ink-soft">Belajar sejak {joined}</Text> : null}
      </View>

      <View className="mt-4 flex-row flex-wrap gap-3">
        <Tile icon="star" bg="bg-xp-light" color="#F5A623" value={String(totalXp)} label="Total XP" />
        <Tile
          icon="heart"
          bg="bg-heart-light"
          color="#E5484D"
          value={`${hearts}/${MAX_HEARTS}`}
          label={hearts < MAX_HEARTS && remaining > 0 ? `Pulih dalam ${formatCountdown(remaining)}` : 'Hati'}
        />
        <Tile icon="flame" bg="bg-brand-light" color="#F5A623" value={`${currentStreak} Hari`} label="Api aktif" />
        <Tile icon="checkmark-circle" bg="bg-success-light" color="#2EB67D" value={`${completedCount}/${nodes.length}`} label="Level Selesai" />
      </View>

      <View className="mt-4 flex-row items-center gap-3 rounded-2xl bg-xp-light p-4">
        <Ionicons name="trophy" size={20} color="#F5A623" />
        <View>
          <Text className="text-[11px] font-bold uppercase text-ink-soft">Rekor Belajar</Text>
          <Text className="font-bold text-ink">Runtutan terbaik: {bestStreak} hari</Text>
        </View>
      </View>

      <Text className="mb-2 mt-6 font-bold text-ink">
        Pencapaian Saya ({achievements.length}/{defs.length})
      </Text>
      {defs.length === 0 ? <Text className="text-xs text-ink-muted">Belum ada achievement. Isi src/content/achievements.json.</Text> : null}
      <View className="gap-2">
        {defs.map((a) => {
          const got = achievements.includes(a.id);
          return (
            <View key={a.id} className={`flex-row items-center gap-3 rounded-2xl bg-white p-3 ${got ? '' : 'opacity-50'}`}>
              <View className={`h-10 w-10 items-center justify-center rounded-full ${got ? 'bg-success-light' : 'bg-surface-muted'}`}>
                <Ionicons name={a.icon as keyof typeof Ionicons.glyphMap} size={18} color={got ? '#2EB67D' : '#A0A3BD'} />
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-ink">{a.title}</Text>
                <Text className="text-[11px] text-ink-soft">{a.description}</Text>
              </View>
              {got ? <Ionicons name="checkmark" size={16} color="#2EB67D" /> : <Ionicons name="lock-closed" size={14} color="#A0A3BD" />}
            </View>
          );
        })}
      </View>

      <Button title="Keluar" variant="ghost" icon="log-out-outline" onPress={logout} className="mt-6" />
    </Screen>
  );
}

function Tile({ icon, bg, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; bg: string; color: string; value: string; label: string }) {
  return (
    <View className="flex-row items-center gap-2 rounded-2xl bg-white p-3" style={{ width: '48%' }}>
      <View className={`h-9 w-9 items-center justify-center rounded-full ${bg}`}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <View className="flex-1">
        <Text className="font-extrabold text-ink">{value}</Text>
        <Text className="text-[10px] text-ink-soft" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}
