import { Text as RNText, TextProps as RNTextProps } from 'react-native';

import { useTheme } from '@/theme';

type Variant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyMedium'
  | 'caption'
  | 'captionMedium'
  | 'tiny';

type Tone =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'inverse'
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'onPrimary';

export type TextProps = RNTextProps & {
  variant?: Variant;
  tone?: Tone;
  center?: boolean;
};

/**
 * Always use this instead of react-native's <Text>.
 * It guarantees Vazirmatn + a token color, so no screen can drift.
 */
export function Text({
  variant = 'body',
  tone = 'default',
  center,
  style,
  ...rest
}: TextProps) {
  const t = useTheme();

  const toneColor: Record<Tone, string> = {
    default: t.colors.text,
    secondary: t.colors.textSecondary,
    muted: t.colors.textMuted,
    inverse: t.colors.textInverse,
    primary: t.colors.primary,
    accent: t.colors.accent,
    success: t.colors.success,
    warning: t.colors.warning,
    danger: t.colors.danger,
    onPrimary: t.colors.onPrimary,
  };

  return (
    <RNText
      style={[
        t.typography[variant],
        { color: toneColor[tone] },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}