import { router } from 'expo-router';
import { Building2, MapPin, MapPinned, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import type { Coords } from '@/components/map/MapPicker';
import {
  Button,
  Card,
  Divider,
  Input,
  Screen,
  Select,
  Skeleton,
  Text,
  type SelectOption,
} from '@/components/ui';
import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { deleteCenter, updateCenter } from '@/features/center/api';
import { LocationPickerModal } from '@/features/center/components/LocationPickerModal';
import { useCenterCategories } from '@/features/center/hooks';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { ApiError } from '@/lib/errors';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

export default function EditCenterScreen() {
  const t = useTheme();
  const center = useCenterStore(selectActiveCenter);
  const replaceCenter = useCenterStore((s) => s.replaceCenter);
  const resetCenters = useCenterStore((s) => s.reset);
  const { categories, loading: loadingCategories } = useCenterCategories();

  const [name, setName] = useState(center?.name ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(
    center?.categoryId ?? null,
  );
  const [description, setDescription] = useState(center?.description ?? '');
  const [city, setCity] = useState(center?.city ?? '');
  const [address, setAddress] = useState(center?.address ?? '');
  const [coords, setCoords] = useState<Coords | null>(
    center?.lat != null && center?.lng != null
      ? { lat: Number(center.lat), lng: Number(center.lng) }
      : null,
  );

  const [mapOpen, setMapOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions: SelectOption[] = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  const errors = {
    name: !name.trim()
      ? 'نام مرکز را وارد کنید.'
      : name.trim().length < 3
        ? 'نام مرکز کوتاه است.'
        : undefined,
    categoryId: !categoryId ? 'دسته‌بندی را انتخاب کنید.' : undefined,
  };

  const show = (key: keyof typeof errors) => (touched ? errors[key] : undefined);

  const save = async () => {
    if (!center) return;
    setTouched(true);
    setError(null);
    if (errors.name || errors.categoryId || !categoryId) return;

    setSaving(true);
    try {
      // UpdateCenterDto is PartialType(CreateCenterDto) — send only what the
      // DTO knows about, and let api.ts drop empty optional strings.
      const updated = await updateCenter(center.id, {
        name: name.trim(),
        categoryId,
        description: description.trim() || undefined,
        city: city.trim() || undefined,
        address: address.trim() || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      replaceCenter(updated);
      router.back();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!center) return;
    Alert.alert(
      'حذف مرکز',
      `«${center.name}» و تمام سرویس‌ها، پرسنل و نوبت‌های آن حذف می‌شود. این کار قابل بازگشت نیست.`,
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف مرکز',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCenter(center.id);
              // Clearing the store makes the root guard re-evaluate and send
              // the owner back into onboarding.
              resetCenters();
              router.replace('/');
            } catch (e) {
              Alert.alert('خطا', (e as ApiError).message);
            }
          },
        },
      ],
    );
  };

  if (!center) {
    return (
      <Screen>
        <Text center>مرکزی برای ویرایش یافت نشد.</Text>
        <Button label="بازگشت" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      keyboardAvoiding
      footer={<Button label="ذخیره تغییرات" onPress={save} loading={saving} />}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
        <AuthBackButton />
        <Text variant="title">ویرایش مرکز</Text>
      </View>

      <View style={{ gap: t.spacing.sm }}>
        <Input
          label="نام مرکز"
          value={name}
          onChangeText={setName}
          error={show('name')}
          icon={<Building2 size={18} color={t.colors.textMuted} />}
        />

        {loadingCategories ? (
          <Skeleton height={52} radius={t.radius.md} />
        ) : (
          <Select
            label="دسته‌بندی"
            options={categoryOptions}
            value={categoryId}
            onChange={setCategoryId}
            error={show('categoryId')}
            sheetTitle="دسته‌بندی مرکز"
          />
        )}

        <Input
          label="توضیحات"
          placeholder="خدمات و ویژگی‌های مرکز"
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={500}
        />

        <Input label="شهر" value={city} onChangeText={setCity} />

        <Input
          label="آدرس"
          value={address}
          onChangeText={setAddress}
          multiline
          icon={<MapPin size={18} color={t.colors.textMuted} />}
        />
      </View>

      <Card>
        <Text variant="heading">موقعیت روی نقشه</Text>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          {coords
            ? `${toPersianDigits(coords.lat.toFixed(5))} ، ${toPersianDigits(coords.lng.toFixed(5))}`
            : 'ثبت نشده — مرکز روی نقشه‌ی اپ مشتریان دیده نمی‌شود.'}
        </Text>
        <Button
          label={coords ? 'تغییر موقعیت' : 'انتخاب موقعیت'}
          variant={coords ? 'secondary' : 'primary'}
          size="sm"
          icon={
            <MapPinned
              size={16}
              color={coords ? t.colors.text : t.colors.onPrimary}
            />
          }
          onPress={() => setMapOpen(true)}
          style={{ marginTop: t.spacing.sm }}
        />
      </Card>

      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}

      <Card>
        <Text variant="heading" tone="danger">
          منطقه خطر
        </Text>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          حذف مرکز تمام داده‌های مرتبط را از بین می‌برد.
        </Text>
        <Divider />
        <Button
          label="حذف مرکز"
          variant="outline"
          icon={<Trash2 size={18} color={t.colors.danger} />}
          onPress={confirmDelete}
          style={{ marginTop: t.spacing.sm }}
        />
      </Card>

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