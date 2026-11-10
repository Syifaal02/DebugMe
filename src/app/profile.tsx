import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { MAX_HEARTS } from '@/constants/gamification';
import { colors } from '@/constants/theme';
import { useHeartTimer } from '@/hooks/useHeartTimer';
import { useLearningPath } from '@/hooks/useLearningPath';
import { formatCountdown } from '@/lib/date';
import { contentService } from '@/services/contentService';
import { effectiveStreak } from '@/services/gamificationRules';
import { progressService } from '@/services/progressService';
import { useAuthStore } from '@/stores/authStore';
import { useProgressStore } from '@/stores/progressStore';
import type { AchievementDef } from '@/types/content';

/** Profil Saya: foto profil (ketuk untuk ganti), total XP, heart, streak, level selesai, rekor, pencapaian. (PIC: Front End 2) */
export default function Profile() {
  const { user, signOut, updateAvatar, error } = useAuthStore();
  const [uploading, setUploading] = useState(false);
  const progress = useProgressStore();
  const { totalXp, bestStreak, achievements } = progress;
  const currentStreak = effectiveStreak(progress);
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

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (res.canceled) return;
    setUploading(true);
    await updateAvatar(res.assets[0]);
    setUploading(false);
  };

  const joined = user ? new Date(user.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '';

  return (
    <Screen
      scroll
      className="pt-5"
      header={
        <View className="flex-row items-center justify-between border-b border-surface-low px-5 py-3">
          <Pressable onPress={() => router.back()} hitSlop={10} className="w-11">
            <Ionicons name="arrow-back" size={26} color={colors.ink} />
          </Pressable>
          <Text className="font-body-bold text-xl text-ink">Profil Saya</Text>
          <View className="h-11 w-11 items-center justify-center rounded-full bg-primary">
            <Ionicons name="person-outline" size={20} color="#FFFFFF" />
          </View>
        </View>
      }
    >
      {/* Kartu identitas */}
      <View className="items-center overflow-hidden rounded-[32px] bg-surface-low px-5 pb-5 pt-6">
        <View className="absolute -right-10 -top-8 h-44 w-44 rounded-full bg-sky-tint" />
        <View className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-sun-pale" />
        <PressableScale onPress={pickAvatar} disabled={uploading} accessibilityLabel="Ganti foto profil">
          <View className="h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-sky-light bg-white">
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <Ionicons name="person" size={44} color={colors.primary} />
            )}
            {uploading ? (
              <View className="absolute inset-0 items-center justify-center bg-black/40">
                <ActivityIndicator color="#FFFFFF" />
              </View>
            ) : null}
          </View>
          <View className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-sun">
            <Ionicons name="camera" size={16} color={colors.ink} />
          </View>
        </PressableScale>
        <Text className="mt-2 font-body-md text-xs text-ink-muted">Ketuk foto untuk mengganti</Text>
        {error ? <Text className="mt-1 text-center font-body-md text-xs text-danger">{error}</Text> : null}
        <Text className="mt-2 font-body-xb text-[28px] text-ink">{user?.username ?? 'Siswa'}</Text>
        <View className="mt-1 flex-row items-center gap-1.5 rounded-full bg-surface-high px-3 py-1.5">
          <Ionicons name="school" size={14} color={colors.primary} />
          <Text className="font-body-sb text-[13px] text-ink-soft">
            Siswa SMK RPL • Pemula Percabangan
          </Text>
        </View>
        {joined ? (
          <View className="mt-2 flex-row items-center gap-1.5">
            <Ionicons name="calendar-outline" size={14} color={colors.inkMuted} />
            <Text className="font-body-md text-[13px] text-ink-muted">Belajar sejak {joined}</Text>
          </View>
        ) : null}
      </View>

      {/* Statistik */}
      <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
        <Tile icon="star" bg="bg-sun" color={colors.ink} value={String(totalXp)} label="Total XP" />
        <Tile
          icon="heart"
          bg="bg-danger-soft"
          color={colors.danger}
          value={`${hearts}/${MAX_HEARTS}`}
          label={hearts < MAX_HEARTS && remaining > 0 ? `+1 dalam ${formatCountdown(remaining)}` : 'Hati penuh'}
        />
        <Tile icon="flame" bg="bg-sky-soft" color={colors.flame} value={`${currentStreak} Hari`} label="Api aktif" />
        <Tile icon="checkmark-circle" bg="bg-mint-bright" color={colors.mintDeep} value={`${completedCount}/${nodes.length}`} label="Level Selesai" />
      </View>

      {/* Rekor */}
      <View className="mt-5 flex-row items-center gap-4 bg-sun-rekor px-5 py-5">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-sun">
          <Ionicons name="medal-outline" size={22} color={colors.sunInk} />
        </View>
        <View>
          <Text className="font-body-bold text-[13px] uppercase text-sun-deep">Rekor Belajar</Text>
          <Text className="font-body-sb text-xl text-ink">Runtutan terbaik: {bestStreak} hari</Text>
        </View>
      </View>

      {/* Pencapaian */}
      <View className="mb-3 mt-7 flex-row items-center gap-2">
        <Text className="font-body-bold text-2xl text-ink">Pencapaian Saya</Text>
        <View className="rounded-full bg-sky-light px-2.5 py-0.5">
          <Text className="font-body-bold text-sm text-primary-deep">
            {achievements.length}/{defs.length}
          </Text>
        </View>
      </View>
      {defs.length === 0 ? <Text className="font-body text-xs text-ink-muted">Belum ada achievement. Isi src/content/achievements.json.</Text> : null}
      <View className="gap-3">
        {defs.map((a) => {
          const got = achievements.includes(a.id);
          return (
            <View key={a.id} className={`flex-row items-center gap-4 bg-white p-4 ${got ? '' : 'opacity-60'}`}>
              <View className={`h-14 w-14 items-center justify-center rounded-full ${got ? 'bg-mint-bright' : 'bg-sky-soft'}`}>
                <Ionicons name={a.icon as keyof typeof Ionicons.glyphMap} size={24} color={got ? colors.mintDeep : colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="font-body-sb text-lg text-ink">{a.title}</Text>
                <Text className="font-body text-[13px] text-ink-ghost">{a.description}</Text>
              </View>
              {got ? <Ionicons name="checkmark" size={20} color={colors.mint} /> : <Ionicons name="lock-closed" size={16} color={colors.inkFaint} />}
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
    <View className="flex-row items-center gap-3 bg-white p-3" style={{ width: '48.5%' }}>
      <View className={`h-12 w-12 items-center justify-center rounded-full ${bg}`}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View className="flex-1">
        <Text className="font-body-xb text-xl text-ink">{value}</Text>
        <Text className="font-body text-[12px] text-ink-muted" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}
