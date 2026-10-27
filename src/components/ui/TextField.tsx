import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors } from '@/constants/theme';

interface Props extends TextInputProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  secure?: boolean;
  right?: React.ReactNode;
}

export function TextField({ label, icon, secure, right, ...input }: Props) {
  const [hidden, setHidden] = useState(Boolean(secure));
  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="font-body-bold text-[13px] uppercase text-ink">{label}</Text>
        {right}
      </View>
      <View className="min-h-[54px] flex-row items-center gap-3 rounded-2xl bg-surface-low px-4">
        {icon ? <Ionicons name={icon} size={20} color={colors.inkSoft} /> : null}
        <TextInput
          className="flex-1 py-3 font-body-md text-base text-ink"
          placeholderTextColor={colors.inkFaint}
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...input}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.inkSoft} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
