import { ReactNode, useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Cap the content height as a fraction of the screen. */
  maxHeightRatio?: number;
};

/**
 * Bottom sheet built on RN's Modal — no extra native dependency, which keeps
 * the Cafe Bazaar APK smaller and avoids a Reanimated setup.
 */
export function Sheet({
  visible,
  onClose,
  title,
  children,
  maxHeightRatio = 0.75,
}: SheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible, slide]);

  const translateY = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        style={{ flex: 1, backgroundColor: t.colors.overlay }}
      />

      <Animated.View
        style={{
          transform: [{ translateY }],
          backgroundColor: t.colors.surface,
          borderTopLeftRadius: t.radius.xl,
          borderTopRightRadius: t.radius.xl,
          paddingTop: t.spacing.sm,
          paddingBottom: insets.bottom + t.spacing.md,
          maxHeight: Dimensions.get('window').height * maxHeightRatio,
        }}
      >
        {/* grab handle */}
        <View
          style={{
            alignSelf: 'center',
            width: 40,
            height: 4,
            borderRadius: 2,
            backgroundColor: t.colors.borderStrong,
            marginBottom: t.spacing.sm,
          }}
        />

        {title ? (
          <Text
            variant="heading"
            style={{
              paddingHorizontal: t.spacing.md,
              paddingBottom: t.spacing.sm,
            }}
          >
            {title}
          </Text>
        ) : null}

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: t.spacing.md }}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}