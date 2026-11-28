import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/authStore';

/** Lupa Sandi — kirim kode OTP ke email lalu atur ulang sandi langsung di aplikasi. */
export default function ForgotPassword() {
  const init = useAuthStore((s) => s.init);
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    setError(null);
    setLoading(true);
    try {
      await authService.resetPassword(email.trim());
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim kode reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      await authService.verifyRecoveryOtp(email.trim(), otp);
      await authService.updatePassword(newPassword);
      await authService.signOut();
      await init();

      Alert.alert(
        'Kata Sandi Diperbarui',
        'Silakan masuk kembali menggunakan kata sandi baru kamu.',
        [{ text: 'Ke Halaman Login', onPress: () => router.replace('/(auth)/login') }],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll background={<SoftBackground />}>
      <BrandHeader
        title={step === 'email' ? 'Lupa Kata Sandi?' : 'Buat Sandi Baru'}
        subtitle={
          step === 'email'
            ? 'Masukkan emailmu, kami kirimkan kode verifikasi 6 digit.'
            : `Masukkan kode 6 digit yang dikirim ke ${email.trim()}`
        }
      />

      <Card className="mt-6 rounded-[28px] p-6">
        {step === 'email' ? (
          <>
            <TextField
              label="Email"
              icon="at"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="nama@smk.sch.id"
              value={email}
              onChangeText={setEmail}
            />
            {error ? <Text className="mb-3 text-sm font-body-md text-danger">{error}</Text> : null}
            <Button
              title="KIRIM KODE VERIFIKASI"
              iconRight="arrow-forward"
              onPress={handleSendCode}
              loading={loading}
              className="mt-1"
            />
          </>
        ) : (
          <>
            <TextField
              label="Kode Verifikasi (6 Digit)"
              icon="key"
              keyboardType="number-pad"
              maxLength={6}
              placeholder="123456"
              value={otp}
              onChangeText={setOtp}
            />
            <TextField
              label="Kata Sandi Baru"
              icon="lock-closed"
              secureTextEntry
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextField
              label="Konfirmasi Kata Sandi Baru"
              icon="lock-closed"
              secureTextEntry
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            {error ? <Text className="mb-3 text-sm font-body-md text-danger">{error}</Text> : null}
            <Button
              title="SIMPAN KATA SANDI BARU"
              iconRight="checkmark"
              onPress={handleResetPassword}
              loading={loading}
              className="mt-1"
            />
            <Button
              title="Kirim Ulang Kode"
              variant="ghost"
              onPress={handleSendCode}
              disabled={loading}
              className="mt-2"
            />
          </>
        )}
      </Card>

      <Button
        title="Kembali ke Login"
        variant="ghost"
        icon="arrow-back"
        onPress={() => router.back()}
        className="mt-4"
      />
    </Screen>
  );
}