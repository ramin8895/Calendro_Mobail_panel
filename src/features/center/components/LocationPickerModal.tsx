import * as Location from 'expo-location';
import { Crosshair, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Input, Text } from '@/components/ui';
import {
  DEFAULT_COORDS,
  MapPicker,
  type Coords,
  type MapPickerHandle,
} from '@/components/map/MapPicker';
import { toEnglishDigits, toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

export type LocationPickerModalProps = {
  visible: boolean;
  initial: Coords | null;
  onClose: () => void;
  onConfirm: (coords: Coords) => void;
};

export function LocationPickerModal({
  visible,
  initial,
  onClose,
  onConfirm,
}: LocationPickerModalProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapPickerHandle>(null);

  const [coords, setCoords] = useState<Coords>(initial ?? DEFAULT_COORDS);
  const [locating, setLocating] = useState(false);
  const [manual, setManual] = useState(false);
  const [latText, setLatText] = useState('');
  const [lngText, setLngText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  /** Permission is requested here, at the moment of use — not at app start. */
  const useMyLocation = async () => {
    setLocating(true);
    setNotice(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setNotice('دسترسی به موقعیت مکانی داده نشد.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setCoords(next);
      mapRef.current?.moveTo(next);
    } catch {
      setNotice('دریافت موقعیت مکانی ممکن نشد.');
    } finally {
      setLocating(false);
    }
  };

  const applyManual = () => {
    const lat = Number(toEnglishDigits(latText));
    const lng = Number(toEnglishDigits(lngText));

    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setNotice('عرض جغرافیایی معتبر نیست.');
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setNotice('طول جغرافیایی معتبر نیست.');
      return;
    }

    setNotice(null);
    setCoords({ lat, lng });
    mapRef.current?.moveTo({ lat, lng });
    setManual(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: t.colors.background }}>
        <View
          style={{
            paddingTop: insets.top + t.spacing.xs,
            paddingHorizontal: t.spacing.md,
            paddingBottom: t.spacing.sm,
            flexDirection: 'row',
            alignItems: 'center',
            gap: t.spacing.sm,
            backgroundColor: t.colors.surface,
            borderBottomWidth: 1,
            borderBottomColor: t.colors.divider,
          }}
        >
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="بستن">
            <X size={24} color={t.colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text variant="heading">انتخاب موقعیت مرکز</Text>
            <Text variant="tiny" tone="muted">
              روی نقشه بزنید یا نشانگر را جابه‌جا کنید.
            </Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <MapPicker ref={mapRef} value={initial} onChange={setCoords} />

          <Pressable
            onPress={useMyLocation}
            disabled={locating}
            accessibilityLabel="موقعیت من"
            style={{
              position: 'absolute',
              bottom: t.spacing.md,
              left: t.spacing.md,
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: t.colors.surface,
              opacity: locating ? 0.5 : 1,
              ...(t.shadows.md as object),
            }}
          >
            <Crosshair size={22} color={t.colors.primary} />
          </Pressable>
        </View>

        <View
          style={{
            paddingHorizontal: t.spacing.md,
            paddingTop: t.spacing.sm,
            paddingBottom: insets.bottom + t.spacing.md,
            gap: t.spacing.xs,
            backgroundColor: t.colors.surface,
            borderTopWidth: 1,
            borderTopColor: t.colors.divider,
          }}
        >
          <Text variant="caption" tone="muted">
            مختصات: {toPersianDigits(coords.lat.toFixed(5))} ،{' '}
            {toPersianDigits(coords.lng.toFixed(5))}
          </Text>

          {notice ? (
            <Text variant="tiny" tone="danger">
              {notice}
            </Text>
          ) : null}

          {manual ? (
            <View style={{ gap: t.spacing.xs }}>
              <View style={{ flexDirection: 'row', gap: t.spacing.xs }}>
                <Input
                  label="عرض (lat)"
                  placeholder="35.69970"
                  keyboardType="numbers-and-punctuation"
                  value={latText}
                  onChangeText={setLatText}
                  containerStyle={{ flex: 1 }}
                />
                <Input
                  label="طول (lng)"
                  placeholder="51.33810"
                  keyboardType="numbers-and-punctuation"
                  value={lngText}
                  onChangeText={setLngText}
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <Button label="اعمال مختصات" variant="secondary" onPress={applyManual} />
            </View>
          ) : (
            <Button
              label="ورود دستی مختصات"
              variant="ghost"
              size="sm"
              onPress={() => setManual(true)}
            />
          )}

          <Button label="تأیید موقعیت" onPress={() => onConfirm(coords)} />
        </View>
      </View>
    </Modal>
  );
}