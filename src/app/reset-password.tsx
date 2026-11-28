import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveNewPassword = async () => {
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(error.message);

      Alert.alert('Berhasil', 'Kata sandi baru berhasil disimpan.', [
        {
          text: 'Lanjut ke Beranda',
          onPress: () => router.replace('/(tabs)'),
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="justify-center flex-1 px-6"
      >
        <View className="items-center mb-6">
          <View className="items-center justify-center w-16 h-16 mb-4 rounded-2xl bg-primary/15">
            <Ionicons name="key-outline" size={32} color={colors.primary} />
          </View>
          <Text className="text-2xl font-display text-ink">Buat Kata Sandi Baru</Text>
          <Text className="mt-2 font-sans text-sm text-center text-ink-muted">
            Masukkan kata sandi baru untuk akun DebugMe kamu.
          </Text>
        </View>

        {errorMsg && (
          <View className="p-3 mb-4 rounded-xl bg-red-500/10">
            <Text className="text-sm text-red-600 font-sans-medium">{errorMsg}</Text>
          </View>
        )}

        <View className="mb-4">
          <Text className="mb-1.5 font-sans-semibold text-sm text-ink">Kata Sandi Baru</Text>
          <View className="flex-row items-center px-4 border rounded-2xl border-line bg-surface-low">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Minimal 6 karakter"
              placeholderTextColor={colors.inkMuted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              className="flex-1 py-3.5 font-sans text-base text-ink"
            />
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.inkMuted}
              />
            </Pressable>
          </View>
        </View>

        <View className="mb-6">
          <Text className="mb-1.5 font-sans-semibold text-sm text-ink">Konfirmasi Kata Sandi</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Ulangi kata sandi baru"
            placeholderTextColor={colors.inkMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            className="rounded-2xl border border-line bg-surface-low px-4 py-3.5 font-sans text-base text-ink"
          />
        </View>

        <Pressable
          onPress={handleSaveNewPassword}
          disabled={loading}
          className="items-center justify-center py-4 rounded-2xl bg-primary active:opacity-90"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-base text-white font-sans-bold">Simpan Kata Sandi</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}