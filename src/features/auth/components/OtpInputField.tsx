import { useRef } from 'react';
import { TextInput, View } from 'react-native';

import { toEnglishDigits } from '@/lib/format';
import { useTheme } from '@/theme';

export type OtpInputFieldProps = {
  length: number;
  value: string;
  onChange: (code: string) => void;
  error?: boolean;
  autoFocus?: boolean;
};

/**
 * One TextInput per digit so the OS numeric keyboard stays up and each box
 * gets its own focus ring. Typing a digit advances focus; backspace on an
 * empty box moves back. Pasting the full SMS code into any box fills all
 * boxes at once.
 */
export function OtpInputField({
  length,
  value,
  onChange,
  error,
  autoFocus,
}: OtpInputFieldProps) {
  const t = useTheme();
  const inputs = useRef<Array<TextInput | null>>([]);
  const digits = value.split('');

  const setDigitAt = (index: number, raw: string) => {
    const clean = toEnglishDigits(raw).replace(/\D/g, '');

    // Pasting the whole code into one box.
    if (clean.length > 1) {
      onChange(clean.slice(0, length));
      const nextIndex = Math.min(clean.length, length - 1);
      inputs.current[nextIndex]?.focus();
      return;
    }

    const next = digits.slice(0, length);
    next[index] = clean;
    const joined = next.join('').slice(0, length);
    onChange(joined);

    if (clean && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
      const next = digits.slice(0, length);
      next[index - 1] = '';
      onChange(next.join(''));
    }
  };

  return (
    <View
      style={{
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        gap: t.spacing.xs,
      }}
    >
      {Array.from({ length }).map((_, index) => {
        const filled = Boolean(digits[index]);
        return (
          <TextInput
            key={index}
            ref={(r) => {
              inputs.current[index] = r;
            }}
            value={digits[index] ?? ''}
            onChangeText={(v) => setDigitAt(index, v)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
            keyboardType="number-pad"
            maxLength={length} // allow paste of the full code into any box
            autoFocus={autoFocus && index === 0}
            textAlign="center"
            style={{
              ...t.typography.title,
              color: t.colors.text,
              width: 48,
              height: 56,
              borderRadius: t.radius.md,
              borderWidth: 1.5,
              borderColor: error
                ? t.colors.danger
                : filled
                  ? t.colors.primary
                  : t.colors.border,
              backgroundColor: t.colors.surface,
            }}
          />
        );
      })}
    </View>
  );
}