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
      <View className="mb-1.5 flex-row items-center justify-between">
        <Text className="font-heading text-xs uppercase tracking-wider text-night">{label}</Text>
        {right}
      </View>
      <View className="flex-row items-center gap-2 rounded-xl border border-white bg-white/80 px-3">
        {icon ? <Ionicons name={icon} size={18} color={colors.skyInk} /> : null}
        <TextInput
          className="flex-1 py-3 font-body text-base text-night"
          placeholderTextColor={colors.inkMuted}
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...input}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} color={colors.skyInk} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
