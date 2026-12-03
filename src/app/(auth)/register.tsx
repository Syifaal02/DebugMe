import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

/**
 * Registrasi: nama pengguna, email, kata sandi, konfirmasi kata sandi.
 * Jika konfirmasi email aktif, tampilkan input kode OTP 6 digit dari email.
 * Dari layar kode bisa kembali ke formulir (isian tetap tersimpan) untuk memperbaiki email yang salah ketik.
 */
export default function Register() {
  const { signUp, verifyEmailOtp, resendSignUpOtp, cancelPendingSignup, pendingEmail, error, notice, clearError } =
    useAuthStore();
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
    // Aturan sama dengan Edit Profil (authService.validateUsername)
    if (!/^[a-z0-9_]{3,20}$/.test(form.username))
      return setLocalError('Username harus 3–20 karakter (huruf kecil, angka, atau underscore _).');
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

  /** Kembali ke formulir daftar; nama, email & kata sandi masih terisi sehingga cukup perbaiki yang salah. */
  const backToForm = () => {
    setOtp('');
    setLocalError(null);
    cancelPendingSignup();
  };

  // Tombol kembali Android di layar kode → kembali ke formulir, bukan keluar dari halaman daftar
  useEffect(() => {
    if (!pendingEmail) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      backToForm();
      return true;
    });
    return () => sub.remove();
  });

  // Tampilan langkah 2: Input kode OTP 6 digit setelah email terkirim
  if (pendingEmail) {
    return (
      <Screen scroll background={<SoftBackground />}>
        <Pressable
          onPress={backToForm}
          hitSlop={10}
          accessibilityLabel="Kembali ke formulir daftar"
          className="mt-2 h-11 w-11 items-center justify-center rounded-full bg-white"
        >
          <Ionicons name="arrow-back" size={22} color={colors.ink} />
        </Pressable>
        <BrandHeader title="Verifikasi Email" subtitle="Masukkan kode 6 digit yang dikirim ke:" />

        {/* email tujuan + tombol ubah (untuk email salah ketik) */}
        <View className="mt-3 flex-row items-center self-center rounded-full bg-white py-1.5 pl-4 pr-1.5">
          <Ionicons name="mail-outline" size={16} color={colors.primary} />
          <Text className="ml-2 mr-3 shrink font-body-bold text-sm text-ink" numberOfLines={1}>
            {pendingEmail}
          </Text>
          <Pressable
            onPress={backToForm}
            accessibilityLabel="Ubah email"
            className="flex-row items-center gap-1 rounded-full bg-sky-tint px-3 py-1.5"
          >
            <Ionicons name="create-outline" size={14} color={colors.primary} />
            <Text className="font-body-bold text-xs text-primary">Ubah</Text>
          </Pressable>
        </View>

        <Card className="mt-5 rounded-[28px] p-6">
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

        <Pressable onPress={backToForm} className="mt-6 flex-row items-center justify-center gap-1.5">
          <Ionicons name="alert-circle-outline" size={16} color={colors.inkSoft} />
          <Text className="font-body-md text-sm text-ink-soft">
            Email salah ketik? <Text className="font-body-bold text-primary">Perbaiki data daftar</Text>
          </Text>
        </Pressable>

        <Text className="text-base text-center mt-5 font-body-md text-ink">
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
        <TextField
          label="Nama Pengguna"
          icon="person-outline"
          placeholder="contoh: bagas_adi"
          autoCapitalize="none"
          autoCorrect={false}
          value={form.username}
          onChangeText={(t) => set('username')(t.replace(/\s+/g, '').toLowerCase())}
        />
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