import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Android'de status bar şeffaf olduğundan güvenli alan yalnızca status bar yüksekliğidir (~24-28dp);
 * iOS'taki çentik payı yoktur ve üstteki içerik status bar'a yapışık görünür. Bu yüzden Android'e
 * ek bir pay eklenir. Üst boşluk gereken her ekran `insets.top` yerine bu hook'u kullanmalıdır.
 */
export const ANDROID_TOP_EXTRA = 8;

/** Güvenli alan üst boşluğu (+ Android payı) ve isteğe bağlı ekran-özel `extra` kadar. */
export const useTopInset = (extra = 0) => {
  const { top } = useSafeAreaInsets();
  return top + (Platform.OS === 'android' ? ANDROID_TOP_EXTRA : 0) + extra;
};
