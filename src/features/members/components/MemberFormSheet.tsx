import { useState } from 'react';
import { View } from 'react-native';

import { Button, Input, Sheet, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import { useTheme } from '@/theme';

import type { CreateMemberPayload } from '../types';

export type MemberFormSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateMemberPayload) => Promise<void>;
};

export function MemberFormSheet({
  visible,
  onClose,
  onSubmit,
}: MemberFormSheetProps) {
  const t = useTheme();

  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameError = !fullName.trim() ? 'نام عضو را وارد کنید.' : undefined;

  const reset = () => {
    setFullName('');
    setTitle('');
    setTouched(false);
    setError(null);
  };

  const submit = async () => {
    setTouched(true);
    setError(null);
    if (nameError) return;

    setSubmitting(true);
    try {
      await onSubmit({ fullName, title });
      reset();
      onClose();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={() => {
        reset();
        onClose();
      }}
      title="افزودن پرسنل"
    >
      <View style={{ gap: t.spacing.sm, paddingBottom: t.spacing.sm }}>
        <Input
          label="نام و نام‌خانوادگی"
          placeholder="مثلاً مریم رضایی"
          value={fullName}
          onChangeText={setFullName}
          error={touched ? nameError : undefined}
        />
        <Input
          label="عنوان شغلی (اختیاری)"
          placeholder="مثلاً متخصص رنگ مو"
          value={title}
          onChangeText={setTitle}
        />

        <Text variant="tiny" tone="muted">
          نیازی به حساب کاربری نیست؛ می‌توانید بعداً پرسنل را به یک کاربر متصل
          کنید.
        </Text>

        {error ? (
          <Text variant="caption" tone="danger">
            {error}
          </Text>
        ) : null}

        <Button label="افزودن" onPress={submit} loading={submitting} />
      </View>
    </Sheet>
  );
}