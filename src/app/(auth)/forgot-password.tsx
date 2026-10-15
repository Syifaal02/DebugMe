import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mascot } from '@/components/ui/Mascot';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Title } from '@/components/ui/Title';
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
    <Screen scroll>
      <View className="mt-8 items-center">
        <Mascot size={90} />
        <Title className="mt-2">Lupa Kata Sandi?</Title>
        <Text className="mb-6 mt-1 text-center font-body text-sm text-night/70">
          Masukkan email akunmu, kami akan mengirim tautan untuk mengatur ulang kata sandi.
        </Text>
      </View>
      <Card className="rounded-3xl p-5">
        <TextField label="Email" icon="at" keyboardType="email-address" value={email} onChangeText={setEmail} />
        {error ? <Text className="mb-3 font-body text-sm text-danger">{error}</Text> : null}
        {sent ? <Text className="mb-3 font-body text-sm text-leaf-dark">Tautan reset sudah dikirim. Cek email kamu.</Text> : null}
        <Button title="KIRIM TAUTAN" onPress={submit} loading={loading} />
      </Card>
      <Button title="Kembali ke Login" variant="outline" onPress={() => router.back()} className="mt-4" />
    </Screen>
  );
}
