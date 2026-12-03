import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/stores/authStore';

/** Login: email + kata sandi. Hanya akun yang sudah terdaftar yang bisa masuk. (PIC: Front End 2) */
export default function Login() {
  const { signIn, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    const ok = await signIn(email.trim(), password);
    setLoading(false);
    if (ok) router.replace('/(tabs)');
  };

  return (
    <Screen scroll background={<SoftBackground />}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BrandHeader title="Selamat Datang Kembali!" subtitle="Masuk untuk lanjut belajar." />

        <Card className="mt-6 rounded-[28px] p-6">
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
              <Link href="/(auth)/forgot-password" className="font-body-bold text-sm text-primary">
                Lupa sandi?
              </Link>
            }
          />
          {error ? <Text className="mb-3 font-body-md text-sm text-danger">{error}</Text> : null}
          <Button title="MASUK" iconRight="arrow-forward" onPress={submit} loading={loading} className="mt-1" />
        </Card>

        <Text className="mt-7 text-center font-body-md text-base text-ink">
          Belum punya akun?{'  '}
          <Link href="/(auth)/register" className="font-body-bold text-primary">
            Daftar Sekarang ↗
          </Link>
        </Text>

        <Text className="mt-4 text-center font-body-md text-sm text-ink-soft">
          <Link href="/about" className="font-body-bold text-primary">
            Tentang DebugMe
          </Link>
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
