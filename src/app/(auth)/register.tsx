import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/stores/authStore';

/**
 * Registrasi: nama pengguna, email, kata sandi, konfirmasi kata sandi.
 * Jika konfirmasi email aktif, tampilkan input kode OTP 6 digit dari email.
 */
export default function Register() {
  const { signUp, verifyEmailOtp, resendSignUpOtp, pendingEmail, error, notice, clearError } = useAuthStore();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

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

  const submitOtp = async () => {
    if (!pendingEmail) return;
    if (otp.trim().length < 6) return setLocalError('Masukkan kode verifikasi 6 digit dari email.');
    setLoading(true);
    const ok = await verifyEmailOtp(pendingEmail, otp);
    setLoading(false);
    if (ok) router.replace('/(tabs)');
  };

  const handleResend = async () => {
    if (!pendingEmail || resending) return;
    setLocalError(null);
    setResending(true);
    await resendSignUpOtp(pendingEmail);
    setResending(false);
  };

  // Tampilan langkah 2: Input kode OTP 6 digit setelah email terkirim
  if (pendingEmail) {
    return (
      <Screen scroll background={<SoftBackground />}>
        <BrandHeader
          title="Verifikasi Email"
          subtitle={`Masukkan kode 6 digit yang dikirim ke ${pendingEmail}`}
        />
        <Card className="mt-6 rounded-[28px] p-6">
          <TextField
            label="Kode Verifikasi (6 Digit)"
            icon="keypad-outline"
            keyboardType="number-pad"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChangeText={(t) => {
              setLocalError(null);
              clearError();
              setOtp(t.replace(/[^0-9]/g, ''));
            }}
          />
          {localError || error ? <Text className="mb-3 text-sm font-body-md text-danger">{localError ?? error}</Text> : null}
          {notice ? <Text className="mb-3 text-sm font-body-md text-mint">{notice}</Text> : null}

          <Button title="VERIFIKASI AKUN" iconRight="checkmark-circle-outline" onPress={submitOtp} loading={loading} className="mt-1" />

          <View className="flex-row items-center justify-center mt-5">
            <Text className="text-sm font-body-md text-ink">Tidak menerima kode? </Text>
            <Pressable onPress={handleResend} disabled={resending}>
              <Text className="text-sm font-body-bold text-primary">
                {resending ? 'Mengirim...' : 'Kirim Ulang'}
              </Text>
            </Pressable>
          </View>
        </Card>

        <Text className="text-base text-center mt-7 font-body-md text-ink">
          Sudah terverifikasi?{'  '}
          <Link href="/(auth)/login" className="font-body-bold text-primary">
            Masuk ↗
          </Link>
        </Text>
      </Screen>
    );
  }

  return (
    <Screen scroll background={<SoftBackground />}>
      <BrandHeader title="Buat Akun Baru" subtitle="Mulai petualangan percabanganmu." />
      <Card className="mt-6 rounded-[28px] p-6">
        <TextField label="Nama Pengguna" icon="person-outline" placeholder="Bagas Adi" autoCapitalize="words" value={form.username} onChangeText={set('username')} />
        <TextField label="Email" icon="at" keyboardType="email-address" placeholder="nama@smk.sch.id" value={form.email} onChangeText={set('email')} />
        <TextField label="Kata Sandi" icon="lock-closed-outline" secure placeholder="Minimal 6 karakter" value={form.password} onChangeText={set('password')} />
        <TextField label="Konfirmasi Kata Sandi" icon="lock-closed-outline" secure placeholder="Ulangi kata sandi" value={form.confirm} onChangeText={set('confirm')} />
        {localError || error ? <Text className="mb-3 text-sm font-body-md text-danger">{localError ?? error}</Text> : null}
        {notice ? <Text className="mb-3 text-sm font-body-md text-mint">{notice}</Text> : null}
        <Button title="DAFTAR" iconRight="arrow-forward" onPress={submit} loading={loading} className="mt-1" />
      </Card>
      <Text className="text-base text-center mt-7 font-body-md text-ink">
        Sudah punya akun?{'  '}
        <Link href="/(auth)/login" className="font-body-bold text-primary">
          Masuk ↗
        </Link>
      </Text>
    </Screen>
  );
}