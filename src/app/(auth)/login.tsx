import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mascot } from '@/components/ui/Mascot';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Title } from '@/components/ui/Title';
import { useAuthStore } from '@/stores/authStore';

/** Login: email + kata sandi, atau Masuk Sebagai Siswa Tamu. (PIC: Front End 2) */
export default function Login() {
  const { signIn, signInAsGuest, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState<'login' | 'guest' | null>(null);

  const submit = async () => {
    setLoading('login');
    const ok = await signIn(email.trim(), password);
    setLoading(null);
    if (ok) router.replace('/(tabs)');
  };

  const guest = async () => {
    setLoading('guest');
    const ok = await signInAsGuest();
    setLoading(null);
    if (ok) router.replace('/(tabs)');
  };

  return (
    <Screen scroll>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="mt-6 items-center">
          <Mascot size={110} />
          <Title className="mt-2 text-6xl">
            Debug<Text className="text-sun">Me</Text>
          </Title>
          <Text className="mt-1 font-heading text-lg text-night">Selamat Datang Kembali!</Text>
          <Text className="font-body text-sm text-night/70">Masuk untuk lanjut belajar.</Text>
        </View>

        <Card className="mt-6 rounded-3xl p-5">
          <TextField
            label="Email"
            icon="at"
            keyboardType="email-address"
            placeholder="nama@smk.sch.id"
            value={email}
            onChangeText={(t) => {
              clearError();
              setEmail(t);
            }}
          />
          <TextField
            label="Kata Sandi"
            icon="lock-closed-outline"
            secure
            placeholder="••••••••"
            value={password}
            onChangeText={(t) => {
              clearError();
              setPassword(t);
            }}
            right={
              <Link href="/(auth)/forgot-password" className="font-heading text-xs text-sky-ink">
                Lupa sandi?
              </Link>
            }
          />
          {error ? <Text className="mb-3 font-body text-sm text-danger">{error}</Text> : null}
          <Button title="MASUK" iconRight="arrow-forward" onPress={submit} loading={loading === 'login'} />

          <View className="my-4 flex-row items-center gap-2">
            <View className="h-px flex-1 bg-white" />
            <Text className="font-mono text-[10px] text-night/60">ATAU MASUK CEPAT</Text>
            <View className="h-px flex-1 bg-white" />
          </View>
          <Button title="Masuk Sebagai Siswa Tamu" icon="school-outline" variant="secondary" onPress={guest} loading={loading === 'guest'} />
        </Card>

        <Text className="mt-6 text-center font-body text-sm text-night">
          Belum punya akun?{' '}
          <Link href="/(auth)/register" className="font-heading text-night underline">
            Daftar Sekarang ↗
          </Link>
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
