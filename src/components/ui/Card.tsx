import { ReactNode } from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';

import { ShadowLevel, useTheme } from '@/theme';

export type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  elevation?: ShadowLevel;
  /** Set false when the card holds a full-bleed image or list. */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Card({
  children,
  onPress,
  elevation = 'sm',
  padded = true,
  style,
}: CardProps) {
  const t = useTheme();

  const base: ViewStyle = {
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    padding: padded ? t.spacing.md : 0,
    overflow: 'hidden',
    ...(t.shadows[elevation] as ViewStyle),
  };

  if (!onPress) return <View style={[base, style]}>{children}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        base,
        pressed && { backgroundColor: t.colors.surfacePressed },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}