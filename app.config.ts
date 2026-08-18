import type { ExpoConfig } from 'expo/config';

/**
 * Environment-specific config comes from EAS build profiles / .env,
 * never from hardcoded per-environment source files.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.calendro.ir/api/v1';

const config: ExpoConfig = {
  name: 'کلندرو | پنل مرکز',
  slug: 'calendro-center-panel',
  scheme: 'calendro-center',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#185C5C',
  },
  assetBundlePatterns: ['**/*'],
  android: {
    package: 'ir.calendro.centerpanel',
    versionCode: 7,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#185C5C',
    },

    // دسترسی‌هایی که واقعاً استفاده می‌شن — این لیست جایگزین پیش‌فرض‌ها می‌شه
    permissions: [
      'android.permission.INTERNET',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
    ],

    // دسترسی‌هایی که کتابخانه‌ها اضافه می‌کنن ولی ما نمی‌خوایم.
    // اکسپو برای هرکدوم `tools:node="remove"` می‌ذاره تا از merged manifest حذف بشن.
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.ACCESS_BACKGROUND_LOCATION',
    ],

    // Cafe Bazaar rejects builds that self-update.
    // Do not add expo-updates runtime checks for the Bazaar flavor.
  },
  ios: {
    bundleIdentifier: 'ir.calendro.centerpanel',
    supportsTablet: false,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-font',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'برای ثبت موقعیت مرکز روی نقشه، به موقعیت مکانی شما نیاز داریم.',
        isAndroidBackgroundLocationEnabled: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl: API_URL,
    eas: {
      projectId: '60655c22-b5fb-49ae-bac6-d1fbea9f10cf',
    },
  },
};

export default config;