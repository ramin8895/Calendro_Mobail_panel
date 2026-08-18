import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  /** Rendered before the label (visually on the right in RTL). */
  icon?: ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

const HEIGHTS: Record<ButtonSize, number> = { sm: 40, md: 48, lg: 56 };

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  fullWidth = true,
  style,
  ...rest
}: ButtonProps) {
  const t = useTheme();
  const isDisabled = disabled || loading;

  const palette: Record<
    ButtonVariant,
    { bg: string; bgPressed: string; fg: string; border?: string }
  > = {
    primary: {
      bg: t.colors.primary,
      bgPressed: t.colors.primaryPressed,
      fg: t.colors.onPrimary,
    },
    accent: {
      bg: t.colors.accent,
      bgPressed: t.colors.accentPressed,
      fg: t.colors.onAccent,
    },
    secondary: {
      bg: t.colors.surfaceAlt,
      bgPressed: t.colors.surfacePressed,
      fg: t.colors.text,
    },
    outline: {
      bg: 'transparent',
      bgPressed: t.colors.surfaceAlt,
      fg: t.colors.text,
      border: t.colors.borderStrong,
    },
    ghost: {
      bg: 'transparent',
      bgPressed: t.colors.primarySoft,
      fg: t.colors.primary,
    },
    danger: {
      bg: t.colors.danger,
      bgPressed: t.colors.danger,
      fg: '#FFFFFF',
    },
  };

  const p = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          height: HEIGHTS[size],
          borderRadius: t.radius.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: t.spacing.xs,
          paddingHorizontal: t.spacing.md,
          backgroundColor: pressed ? p.bgPressed : p.bg,
          borderWidth: p.border ? 1 : 0,
          borderColor: p.border,
          opacity: isDisabled ? 0.45 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={p.fg} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <Text
            variant={size === 'sm' ? 'captionMedium' : 'bodyMedium'}
            style={{ color: p.fg }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}