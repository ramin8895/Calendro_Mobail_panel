import { useState } from 'react';
import { View } from 'react-native';

import { Button, Input, Sheet, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import { toEnglishDigits } from '@/lib/format';
import { useTheme } from '@/theme';

import type { CreateServicePayload } from '../types';

export type ServiceFormSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateServicePayload) => Promise<void>;
};

export function ServiceFormSheet({
  visible,
  onClose,
  onSubmit,
}: ServiceFormSheetProps) {
  const t = useTheme();

  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const durationNum = Number(toEnglishDigits(duration));
  const priceNum = Number(toEnglishDigits(price));

  const errors = {
    name: !name.trim() ? 'نام سرویس را وارد کنید.' : undefined,
    duration:
      !duration || Number.isNaN(durationNum) || durationNum < 1
        ? 'مدت‌زمان باید حداقل ۱ دقیقه باشد.'
        : undefined,
    price:
      price === '' || Number.isNaN(priceNum) || priceNum < 0
        ? 'قیمت را وارد کنید.'
        : undefined,
  };

  const show = (key: keyof typeof errors) => (touched ? errors[key] : undefined);

  const reset = () => {
    setName('');
    setDuration('');
    setPrice('');
    setDescription('');
    setTouched(false);
    setError(null);
  };

  const submit = async () => {
    setTouched(true);
    setError(null);
    if (errors.name || errors.duration || errors.price) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name,
        // The DTO validates these with @IsNumber — send numbers, not strings.
        duration: durationNum,
        price: priceNum,
        description,
      });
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
      title="افزودن سرویس"
    >
      <View style={{ gap: t.spacing.sm, paddingBottom: t.spacing.sm }}>
        <Input
          label="نام سرویس"
          placeholder="مثلاً کوتاهی مو"
          value={name}
          onChangeText={setName}
          error={show('name')}
        />

        <View style={{ flexDirection: 'row', gap: t.spacing.xs }}>
          <Input
            label="مدت‌زمان (دقیقه)"
            placeholder="۴۵"
            keyboardType="number-pad"
            normalizeDigits
            value={duration}
            onChangeText={setDuration}
            error={show('duration')}
            containerStyle={{ flex: 1 }}
          />
          <Input
            label="قیمت (تومان)"
            placeholder="۲۵۰۰۰۰"
            keyboardType="number-pad"
            normalizeDigits
            value={price}
            onChangeText={setPrice}
            error={show('price')}
            containerStyle={{ flex: 1 }}
          />
        </View>

        <Input
          label="توضیحات (اختیاری)"
          placeholder="توضیح کوتاه درباره این سرویس"
          value={description}
          onChangeText={setDescription}
          multiline
        />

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