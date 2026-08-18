import { router } from 'expo-router';
import { Building2, MapPin, MapPinned } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import {
  Button,
  Card,
  Divider,
  Input,
  Screen,
  Select,
  Skeleton,
  Stepper,
  Text,
  type SelectOption,
} from '@/components/ui';
import { createCenter } from '@/features/center/api';
import { useCenterCategories } from '@/features/center/hooks';
import { LocationPickerModal } from '@/features/center/components/LocationPickerModal';
import { useCenterStore } from '@/features/center/store';
import type { Coords } from '@/components/map/MapPicker';
import { ApiError } from '@/lib/errors';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

const STEPS = ['اطلاعات مرکز', 'موقعیت مکانی'];

export default function CreateCenterScreen() {
  const t = useTheme();
  const loadCenters = useCenterStore((s) => s.load);
  const { categories, loading: loadingCategories, error: categoriesError, reload } =
    useCenterCategories();

  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState<Coords | null>(null);
  const [mapOpen, setMapOpen] = useState(false);

  const categoryOptions: SelectOption[] = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  // Only `name` and `categoryId` are required by CreateCenterDto —
  // everything else is optional, so don't invent client-side requirements.
  const errors = {
    name: !name.trim()
      ? 'نام مرکز را وارد کنید.'
      : name.trim().length < 3
        ? 'نام مرکز کوتاه است.'
        : undefined,
    categoryId: !categoryId ? 'دسته‌بندی مرکز را انتخاب کنید.' : undefined,
  };

  const show = (key: keyof typeof errors) => (touched ? errors[key] : undefined);

  const goNext = () => {
    setTouched(true);
    if (errors.name || errors.categoryId) return;
    setTouched(false);
    setStep(1);
  };

  const goBack = () => {
    setTouched(false);
    setFormError(null);
    setStep(0);
  };

  const onSubmit = async () => {
    setTouched(true);
    setFormError(null);

    if (errors.name || errors.categoryId || !categoryId) {
      setStep(0);
      return;
    }

    setSubmitting(true);
    try {
      await createCenter({
        name: name.trim(),
        categoryId,
        description: description.trim() || undefined,
        city: city.trim() || undefined,
        address: address.trim() || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
      });

      // Re-read /centers/my so the route guards see the new center and stop
      // sending us back into onboarding.
      await loadCenters();
      router.replace('/');
    } catch (e) {
      const err = e as ApiError;
      setFormError(err.message);
      if (err.fieldErrors) {
        const keys = Object.keys(err.fieldErrors);
        if (keys.some((k) => ['name', 'categoryId'].includes(k))) setStep(0);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen
      scroll
      keyboardAvoiding
      footer={
        <View style={{ flexDirection: 'row', gap: t.spacing.xs }}>
          {step > 0 ? (
            <Button
              label="قبلی"
              variant="outline"
              onPress={goBack}
              style={{ flex: 1 }}
            />
          ) : null}
          {step === 0 ? (
            <Button label="بعدی" onPress={goNext} style={{ flex: 2 }} />
          ) : (
            <Button
              label="ثبت مرکز"
              onPress={onSubmit}
              loading={submitting}
              style={{ flex: 2 }}
            />
          )}
        </View>
      }
    >
      <View style={{ gap: t.spacing.xs }}>
        <Text variant="display">ثبت مرکز</Text>
        <Text variant="body" tone="secondary">
          برای شروع کار، اطلاعات مرکز خود را تکمیل کنید.
        </Text>
      </View>

      <Stepper current={step} labels={STEPS} />

      {step === 0 ? (
        <View style={{ gap: t.spacing.sm }}>
          <Input
            label="نام مرکز"
            placeholder="مثلاً سالن زیبایی رها"
            value={name}
            onChangeText={setName}
            error={show('name')}
            icon={<Building2 size={18} color={t.colors.textMuted} />}
          />

          {loadingCategories ? (
            <View style={{ gap: t.spacing.xxs }}>
              <Text variant="captionMedium" tone="secondary">
                دسته‌بندی
              </Text>
              <Skeleton height={52} radius={t.radius.md} />
            </View>
          ) : categoriesError ? (
            <Card>
              <Text variant="caption" tone="danger">
                {categoriesError}
              </Text>
              <Button
                label="تلاش دوباره"
                variant="outline"
                size="sm"
                onPress={reload}
                style={{ marginTop: t.spacing.xs }}
              />
            </Card>
          ) : (
            <Select
              label="دسته‌بندی"
              options={categoryOptions}
              value={categoryId}
              onChange={setCategoryId}
              error={show('categoryId')}
              sheetTitle="دسته‌بندی مرکز را انتخاب کنید"
            />
          )}

          <Input
            label="توضیحات (اختیاری)"
            placeholder="خدمات و ویژگی‌های مرکز را کوتاه توضیح دهید."
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={500}
          />
        </View>
      ) : null}

      {step === 1 ? (
        <View style={{ gap: t.spacing.sm }}>
          <Input
            label="شهر (اختیاری)"
            placeholder="مثلاً کرج"
            value={city}
            onChangeText={setCity}
          />
          <Input
            label="آدرس (اختیاری)"
            placeholder="خیابان، کوچه، پلاک، واحد"
            value={address}
            onChangeText={setAddress}
            multiline
            icon={<MapPin size={18} color={t.colors.textMuted} />}
          />
          <View style={{ gap: t.spacing.xxs }}>
            <Text variant="captionMedium" tone="secondary">
              موقعیت روی نقشه (اختیاری)
            </Text>
            <Button
              label={coords ? 'تغییر موقعیت روی نقشه' : 'انتخاب موقعیت روی نقشه'}
              variant={coords ? 'secondary' : 'outline'}
              icon={
                <MapPinned
                  size={18}
                  color={coords ? t.colors.text : t.colors.textSecondary}
                />
              }
              onPress={() => setMapOpen(true)}
            />
            {coords ? (
              <Text variant="tiny" tone="success">
                ثبت شد: {toPersianDigits(coords.lat.toFixed(5))} ،{' '}
                {toPersianDigits(coords.lng.toFixed(5))}
              </Text>
            ) : (
              <Text variant="tiny" tone="muted">
                بدون موقعیت، مرکز شما روی نقشه‌ی اپ مشتریان نمایش داده نمی‌شود.
              </Text>
            )}
          </View>

          <Card>
            <Text variant="heading">بررسی نهایی</Text>
            <View style={{ gap: t.spacing.xs, marginTop: t.spacing.sm }}>
              <ReviewRow label="نام مرکز" value={name} />
              <Divider />
              <ReviewRow
                label="دسته‌بندی"
                value={categories.find((c) => c.id === categoryId)?.name ?? '—'}
              />
              <Divider />
              <ReviewRow label="شهر" value={city} />
              <Divider />
              <ReviewRow label="آدرس" value={address} />
              <Divider />
              <ReviewRow
                label="موقعیت نقشه"
                value={coords ? 'انتخاب شده' : 'انتخاب نشده'}
              />
            </View>
          </Card>

          {formError ? (
            <Text variant="caption" tone="danger">
              {formError}
            </Text>
          ) : null}
        </View>
      ) : null}
      <LocationPickerModal
        visible={mapOpen}
        initial={coords}
        onClose={() => setMapOpen(false)}
        onConfirm={(next) => {
          setCoords(next);
          setMapOpen(false);
        }}
      />
    </Screen>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="caption" style={{ flex: 1, textAlign: 'left' }} numberOfLines={2}>
        {value || '—'}
      </Text>
    </View>
  );
}