import { Eye, EyeOff } from 'lucide-react-native';
import { forwardRef, ReactNode, useState } from 'react';
import {
  Pressable,
  StyleProp,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { toEnglishDigits } from '@/lib/format';
import { useTheme } from '@/theme';

import { Text } from './Text';

export type InputProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  /** Shown under the field in danger tone; also turns the border red. */
  error?: string;
  /** Shown under the field when there is no error. */
  hint?: string;
  icon?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /**
   * Converts Persian/Arabic digits to English on change.
   * Turn this on for phone, price, and any numeric field.
   */
  normalizeDigits?: boolean;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    error,
    hint,
    icon,
    containerStyle,
    normalizeDigits = false,
    secureTextEntry,
    onChangeText,
    onFocus,
    onBlur,
    multiline,
    ...rest
  },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  const borderColor = error
    ? t.colors.danger
    : focused
      ? t.colors.primary
      : t.colors.border;

  return (
    <View style={[{ gap: t.spacing.xxs }, containerStyle]}>
      {label ? (
        <Text variant="captionMedium" tone="secondary">
          {label}
        </Text>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          gap: t.spacing.xs,
          minHeight: t.hitSize.control,
          paddingHorizontal: t.spacing.sm,
          paddingVertical: multiline ? t.spacing.sm : 0,
          borderRadius: t.radius.md,
          borderWidth: 1.5,
          borderColor,
          backgroundColor: t.colors.surface,
        }}
      >
        {icon ? <View style={{ opacity: 0.7 }}>{icon}</View> : null}

        <TextInput
          ref={ref}
          style={[
            t.typography.body,
            {
              flex: 1,
              color: t.colors.text,
              textAlign: 'right',
              // Android adds vertical padding that breaks the 52pt height.
              paddingVertical: 0,
              minHeight: multiline ? 96 : undefined,
              textAlignVertical: multiline ? 'top' : 'center',
            },
          ]}
          placeholderTextColor={t.colors.textMuted}
          secureTextEntry={hidden}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          onChangeText={(value) =>
            onChangeText?.(normalizeDigits ? toEnglishDigits(value) : value)
          }
          {...rest}
        />

        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((v) => !v)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'نمایش رمز' : 'پنهان کردن رمز'}
          >
            {hidden ? (
              <EyeOff size={20} color={t.colors.textMuted} />
            ) : (
              <Eye size={20} color={t.colors.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text variant="tiny" tone="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="tiny" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
});