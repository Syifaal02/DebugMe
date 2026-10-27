import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { BrandHeader } from '@/components/ui/BrandHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SoftBackground } from '@/components/ui/SoftBackground';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/stores/authStore';

/** Lupa Sandi — kirim tautan reset ke email. (PIC: Front End 2, desain belum ada di wireframe) */
export default function ForgotPassword() {
  const { resetPassword, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setSent(await resetPassword(email.trim()));
    setLoading(false);
  };

  return (
    <Screen scroll background={<SoftBackground />}>
      <BrandHeader title="Lupa Kata Sandi?" subtitle="Kami kirim tautan untuk mengatur ulang sandimu." />
      <Card className="mt-6 rounded-[28px] p-6">
        <TextField label="Email" icon="at" keyboardType="email-address" placeholder="nama@smk.sch.id" value={email} onChangeText={setEmail} />
        {error ? <Text className="mb-3 font-body-md text-sm text-danger">{error}</Text> : null}
        {sent ? <Text className="mb-3 font-body-md text-sm text-mint">Tautan reset sudah dikirim. Cek email kamu.</Text> : null}
        <Button title="KIRIM TAUTAN" iconRight="arrow-forward" onPress={submit} loading={loading} className="mt-1" />
      </Card>
      <Button title="Kembali ke Login" variant="ghost" icon="arrow-back" onPress={() => router.back()} className="mt-4" />
    </Screen>
  );
}
