import { ArrowRight } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';

export function AuthBackButton() {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.back()}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="بازگشت"
      style={{
        width: t.hitSize.min,
        height: t.hitSize.min,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: -t.spacing.xs,
      }}
    >
      {/* In RTL, "back" points right. */}
      <ArrowRight size={24} color={t.colors.text} />
    </Pressable>
  );
}