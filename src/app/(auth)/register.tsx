import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mascot } from '@/components/ui/Mascot';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Title } from '@/components/ui/Title';
import { useAuthStore } from '@/stores/authStore';

/**
 * Registrasi: nama pengguna, email, kata sandi, konfirmasi kata sandi.
 * Data valid → akun dibuat → Home. Tidak valid → tampilkan pesan kesalahan. (PIC: Front End 2)
 */
export default function Register() {
  const { signUp, error } = useAuthStore();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => {
    setLocalError(null);
    setForm((f) => ({ ...f, [k]: v }));
  };

  const submit = async () => {
    if (!form.username.trim()) return setLocalError('Nama pengguna wajib diisi.');
    if (form.password !== form.confirm) return setLocalError('Konfirmasi kata sandi tidak sama.');
    setLoading(true);
    const ok = await signUp(form.username.trim(), form.email.trim(), form.password);
    setLoading(false);
    if (ok) router.replace('/(tabs)');
  };

  return (
    <Screen scroll>
      <View className="mt-6 items-center">
        <Mascot size={90} />
        <Title className="mt-2">Buat Akun Baru</Title>
        <Text className="font-body text-sm text-night/70">Mulai petualangan percabanganmu.</Text>
      </View>
      <Card className="mt-6 rounded-3xl p-5">
        <TextField label="Nama Pengguna" icon="person-outline" placeholder="Bagas Adi" autoCapitalize="words" value={form.username} onChangeText={set('username')} />
        <TextField label="Email" icon="at" keyboardType="email-address" placeholder="nama@smk.sch.id" value={form.email} onChangeText={set('email')} />
        <TextField label="Kata Sandi" icon="lock-closed-outline" secure placeholder="Minimal 6 karakter" value={form.password} onChangeText={set('password')} />
        <TextField label="Konfirmasi Kata Sandi" icon="lock-closed-outline" secure value={form.confirm} onChangeText={set('confirm')} />
        {localError || error ? <Text className="mb-3 font-body text-sm text-danger">{localError ?? error}</Text> : null}
        <Button title="DAFTAR" iconRight="arrow-forward" onPress={submit} loading={loading} />
      </Card>
      <Text className="mt-6 text-center font-body text-sm text-night">
        Sudah punya akun?{' '}
        <Link href="/(auth)/login" className="font-heading text-night underline">
          Masuk
        </Link>
      </Text>
    </Screen>
  );
}
