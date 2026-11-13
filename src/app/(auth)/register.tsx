import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/stores/authStore';

/**
 * Registrasi: nama pengguna, email, kata sandi, konfirmasi kata sandi.
 * Data valid → akun dibuat → Home. Tidak valid → tampilkan pesan kesalahan. (PIC: Front End 2)
 */
export default function Register() {
  const { signUp, error, notice, clearError } = useAuthStore();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => {
    setLocalError(null);
    clearError();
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
    <Screen scroll background={<SoftBackground />}>
      <BrandHeader title="Buat Akun Baru" subtitle="Mulai petualangan percabanganmu." />
      <Card className="mt-6 rounded-[28px] p-6">
        <TextField label="Nama Pengguna" icon="person-outline" placeholder="Bagas Adi" autoCapitalize="words" value={form.username} onChangeText={set('username')} />
        <TextField label="Email" icon="at" keyboardType="email-address" placeholder="nama@smk.sch.id" value={form.email} onChangeText={set('email')} />
        <TextField label="Kata Sandi" icon="lock-closed-outline" secure placeholder="Minimal 6 karakter" value={form.password} onChangeText={set('password')} />
<<<<<<< Updated upstream
        <TextField label="Konfirmasi Kata Sandi" icon="lock-closed-outline" secure placeholder="Ulangi kata sandi" value={form.confirm} onChangeText={set('confirm')} />
        {localError || error ? (
          <Text className={`mb-3 font-body-md text-sm ${error?.startsWith('Akun dibuat') ? 'text-primary' : 'text-danger'}`}>
            {localError ?? error}
          </Text>
        ) : null}
        <Button title="DAFTAR" iconRight="arrow-forward" onPress={submit} loading={loading} className="mt-1" />
=======
        <TextField label="Konfirmasi Kata Sandi" icon="lock-closed-outline" secure value={form.confirm} onChangeText={set('confirm')} />
        {localError || error ? <Text className="mb-3 font-body text-sm text-danger">{localError ?? error}</Text> : null}
        {notice ? <Text className="mb-3 font-body text-sm text-leaf-dark">{notice}</Text> : null}
        <Button title="DAFTAR" iconRight="arrow-forward" onPress={submit} loading={loading} />
>>>>>>> Stashed changes
      </Card>
      <Text className="mt-7 text-center font-body-md text-base text-ink">
        Sudah punya akun?{'  '}
        <Link href="/(auth)/login" className="font-body-bold text-primary">
          Masuk ↗
        </Link>
      </Text>
    </Screen>
  );
}
