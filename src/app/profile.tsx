import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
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
import { useAudioStore } from '@/stores/audioStore';
import { useAuthStore } from '@/stores/authStore';
import { useProgressStore } from '@/stores/progressStore';
import type { AchievementDef } from '@/types/content';

const STATUS_PRESETS = [
  'Siswa SMK RPL • Pemula Percabangan',
  'Pejuang Logika C',
  'Calon Software Engineer',
  'Mahasiswa Ilmu Komputer',
];

/** Profil Saya: foto profil, edit nama/username/sekolah/status/hobi, XP, heart, streak, pencapaian. (PIC: Front End 2) */
export default function Profile() {
  const { user, signOut, updateAvatar, updateProfile, error, clearError } = useAuthStore();
  const isMuted = useAudioStore((s) => s.isMuted);
  const toggleMute = useAudioStore((s) => s.toggleMute);
  const [uploading, setUploading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // State form edit profil
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [school, setSchool] = useState('');
  const [statusText, setStatusText] = useState('');
  const [hobby, setHobby] = useState('');

  const progress = useProgressStore();
  const { totalXp, bestStreak, achievements } = progress;
  const currentStreak = effectiveStreak(progress);
  const { hearts, remaining } = useHeartTimer();
  const { nodes, completedCount } = useLearningPath();
  const [defs, setDefs] = useState<AchievementDef[]>([]);

  useEffect(() => {
    contentService.getAchievements().then(setDefs).catch(console.warn);
  }, []);

  const openEditModal = () => {
    clearError();
    setFullName(user?.fullName ?? '');
    setUsername(user?.username ?? '');
    setSchool(user?.school ?? 'SMK RPL');
    setStatusText(user?.status ?? 'Siswa SMK RPL • Pemula Percabangan');
    setHobby(user?.hobby ?? '');
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    const ok = await updateProfile({
      fullName,
      username,
      school,
      status: statusText,
      hobby,
    });
    setSaving(false);
    if (ok) setEditOpen(false);
  };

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
  const displayName = user?.fullName?.trim() || user?.username || 'Siswa';
  const displaySchool = user?.school?.trim() || 'SMK RPL';
  const displayStatus = user?.status?.trim() || 'Siswa SMK RPL • Pemula Percabangan';

  return (
    <Screen
      scroll
      className="pt-5"
      header={
        <View className="flex-row items-center justify-between border-b border-surface-low px-5 py-3">
          <Pressable onPress={() => router.back()} hitSlop={10} className="w-[96px]">
            <Ionicons name="arrow-back" size={26} color={colors.ink} />
          </Pressable>
          <Text className="font-body-bold text-xl text-ink">Profil Saya</Text>
          <View className="w-[96px] flex-row justify-end gap-2">
            <Pressable
              onPress={toggleMute}
              hitSlop={6}
              accessibilityRole="switch"
              accessibilityState={{ checked: !isMuted }}
              accessibilityLabel={isMuted ? 'Nyalakan musik latar' : 'Bisukan musik latar'}
              className="h-11 w-11 items-center justify-center rounded-full bg-surface-low"
            >
              <Ionicons name={isMuted ? 'volume-mute' : 'volume-high'} size={21} color={colors.primary} />
            </Pressable>
            <Pressable
              onPress={openEditModal}
              hitSlop={6}
              accessibilityLabel="Edit Profil"
              className="h-11 w-11 items-center justify-center rounded-full bg-primary"
            >
              <Ionicons name="create-outline" size={21} color="#FFFFFF" />
            </Pressable>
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
        {error && !editOpen ? <Text className="mt-1 text-center font-body-md text-xs text-danger">{error}</Text> : null}

        {/* Nama tampilan & @username */}
        <Text className="mt-2 text-center font-body-xb text-[26px] text-ink">{displayName}</Text>
        {user?.username ? (
          <Text className="font-body-sb text-sm text-primary">@{user.username}</Text>
        ) : null}

        {/* Badge Sekolah & Status */}
        <View className="mt-2.5 flex-row flex-wrap items-center justify-center gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full bg-surface-high px-3 py-1.5">
            <Ionicons name="business-outline" size={14} color={colors.primary} />
            <Text className="font-body-sb text-[13px] text-ink-soft">{displaySchool}</Text>
          </View>

          <View className="flex-row items-center gap-1.5 rounded-full bg-surface-high px-3 py-1.5">
            <Ionicons name="school" size={14} color={colors.primary} />
            <Text className="font-body-sb text-[13px] text-ink-soft">{displayStatus}</Text>
          </View>
        </View>

        {/* Badge Hobi (jika diisi) */}
        {user?.hobby?.trim() ? (
          <View className="mt-2 flex-row items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5">
            <Ionicons name="sparkles-outline" size={14} color={colors.flame} />
            <Text className="font-body-md text-[13px] text-ink-soft">Hobi: {user.hobby.trim()}</Text>
          </View>
        ) : null}

        {/* Tombol Edit Profil & Info bergabung */}
        <View className="mt-3 flex-row items-center gap-3">
          {joined ? (
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="calendar-outline" size={14} color={colors.inkMuted} />
              <Text className="font-body-md text-[13px] text-ink-muted">Sejak {joined}</Text>
            </View>
          ) : null}
          <Pressable
            onPress={openEditModal}
            className="flex-row items-center gap-1 rounded-full bg-white px-3 py-1"
          >
            <Ionicons name="pencil" size={13} color={colors.primary} />
            <Text className="font-body-bold text-xs text-primary">Edit Profil</Text>
          </Pressable>
        </View>
      </View>

      {/* Statistik */}
      <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
        <Tile icon="star" bg="bg-sun" color={colors.ink} value={String(totalXp)} label="Total XP" />
        <Tile
          icon="heart"
          bg="bg-danger-soft"
          color={colors.danger}
          value={`${hearts}/${MAX_HEARTS}`}
          label={hearts < MAX_HEARTS && remaining > 0 ? `Pulih dalam ${formatCountdown(remaining)}` : 'Hati penuh'}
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

      <Button
        title="Tentang DebugMe"
        variant="ghost"
        icon="information-circle-outline"
        onPress={() => router.push('/about')}
        className="mt-6"
      />
      <Button title="Keluar" variant="ghost" icon="log-out-outline" onPress={logout} />

      {/* Modal Edit Profil */}
      <Modal visible={editOpen} animationType="slide" transparent onRequestClose={() => setEditOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 justify-end bg-black/50"
        >
          <View className="max-h-[90%] rounded-t-[32px] bg-white px-5 pb-7 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="font-body-bold text-xl text-ink">Edit Profil</Text>
              <Pressable onPress={() => setEditOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.inkMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 12 }}>
              {/* Ganti Foto di Modal */}
              <View className="items-center">
                <PressableScale onPress={pickAvatar} disabled={uploading}>
                  <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-surface-low">
                    {user?.avatarUrl ? (
                      <Image source={{ uri: user.avatarUrl }} style={{ width: '100%', height: '100%' }} />
                    ) : (
                      <Ionicons name="person" size={36} color={colors.primary} />
                    )}
                    {uploading ? (
                      <View className="absolute inset-0 items-center justify-center bg-black/40">
                        <ActivityIndicator color="#FFFFFF" />
                      </View>
                    ) : null}
                  </View>
                </PressableScale>
                <Pressable onPress={pickAvatar} disabled={uploading} className="mt-1.5">
                  <Text className="font-body-bold text-xs text-primary">
                    {uploading ? 'Mengunggah foto...' : 'Ubah Foto Profil'}
                  </Text>
                </Pressable>
              </View>

              {error ? (
                <View className="rounded-2xl bg-danger-soft px-3.5 py-2.5">
                  <Text className="font-body-md text-xs text-danger">{error}</Text>
                </View>
              ) : null}

              {/* Nama Lengkap */}
              <View>
                <Text className="mb-1.5 font-body-sb text-xs text-ink-soft">Nama Tampilan</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Contoh: Muhammad Iqbal"
                  placeholderTextColor={colors.inkFaint}
                  className="rounded-2xl border border-surface-high bg-surface-low px-4 py-3 font-body-md text-sm text-ink"
                />
              </View>

              {/* Username */}
              <View>
                <Text className="mb-1.5 font-body-sb text-xs text-ink-soft">Username</Text>
                <TextInput
                  value={username}
                  onChangeText={(t) => setUsername(t.replace(/\s+/g, '').toLowerCase())}
                  autoCapitalize="none"
                  placeholder="contoh: iqbal_dev"
                  placeholderTextColor={colors.inkFaint}
                  className="rounded-2xl border border-surface-high bg-surface-low px-4 py-3 font-body-md text-sm text-ink"
                />
                <Text className="mt-1 font-body text-[11px] text-ink-muted">
                  3–20 karakter (huruf kecil, angka, atau garis bawah _)
                </Text>
              </View>

              {/* Asal Sekolah / Kampus */}
              <View>
                <Text className="mb-1.5 font-body-sb text-xs text-ink-soft">Sekolah / Kampus</Text>
                <TextInput
                  value={school}
                  onChangeText={setSchool}
                  placeholder="Contoh: SMKN 1 Bandung / UPI"
                  placeholderTextColor={colors.inkFaint}
                  className="rounded-2xl border border-surface-high bg-surface-low px-4 py-3 font-body-md text-sm text-ink"
                />
              </View>

              {/* Status Belajar */}
              <View>
                <Text className="mb-1.5 font-body-sb text-xs text-ink-soft">Status / Tagline</Text>
                <TextInput
                  value={statusText}
                  onChangeText={setStatusText}
                  placeholder="Contoh: Siswa SMK RPL • Pemula Percabangan"
                  placeholderTextColor={colors.inkFaint}
                  className="rounded-2xl border border-surface-high bg-surface-low px-4 py-3 font-body-md text-sm text-ink"
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
                  <View className="flex-row gap-2">
                    {STATUS_PRESETS.map((preset) => (
                      <Pressable
                        key={preset}
                        onPress={() => setStatusText(preset)}
                        className={`rounded-full px-3 py-1.5 ${
                          statusText === preset ? 'bg-primary' : 'bg-surface-low'
                        }`}
                      >
                        <Text
                          className={`font-body-sb text-xs ${
                            statusText === preset ? 'text-white' : 'text-ink-soft'
                          }`}
                        >
                          {preset}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Hobi */}
              <View>
                <Text className="mb-1.5 font-body-sb text-xs text-ink-soft">Hobi</Text>
                <TextInput
                  value={hobby}
                  onChangeText={setHobby}
                  placeholder="Contoh: Ngoding C, Main Game, Desain"
                  placeholderTextColor={colors.inkFaint}
                  className="rounded-2xl border border-surface-high bg-surface-low px-4 py-3 font-body-md text-sm text-ink"
                />
              </View>
            </ScrollView>

            <View className="mt-3 flex-row gap-3">
              <View className="flex-1">
                <Button title="Batal" variant="ghost" onPress={() => setEditOpen(false)} disabled={saving} />
              </View>
              <View className="flex-1">
                <Button
                  title={saving ? 'Menyimpan...' : 'Simpan'}
                  onPress={handleSaveProfile}
                  disabled={saving}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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