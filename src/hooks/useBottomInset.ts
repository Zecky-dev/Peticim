import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardHeight } from '@hooks/useKeyboardHeight';

/**
 * Android'de kenardan kenara çizimde alt güvenli alan yalnızca hareket çubuğunun yüksekliğidir (~16dp), iOS'taki ev
 * göstergesi payından (34dp) küçüktür; alttaki düğmeler ona yapışık görünür. Bu yüzden Android'e küçük bir ek pay
 * eklenir: toplam boşluk iOS ile yakın (≈39dp) olur; 8dp düğmeleri gereğinden yukarıda, 2 ve 5dp ise alt boşluğu üstteki boşluğa göre dar gösterdi
 * (üst boşluk için `useTopInset` ile aynı yaklaşım). Alt boşluk gereken her sabit çubuk/düğme `insets.bottom` yerine
 * bu hook'u kullanmalıdır.
 */
export const ANDROID_BOTTOM_EXTRA = 7;

/**
 * Bazı Android cihazlar (hareket çubuğu gizli/özel arayüzler) alt güvenli alanı 0 bildirir; düğmeler ve alt çubuk ekran
 * kenarına yapışık kalırdı. Android'de boşluk hiçbir zaman bunun altına inmez.
 */
const ANDROID_MIN_BOTTOM = 24;

/**
 * Klavye açıkken alt çubuk klavyenin hemen üstündedir; hareket çubuğu payı gerekmez, ama düğmeler klavyeye
 * yapışık da görünmemeli (12dp dar kaldı).
 */
const KEYBOARD_OPEN_GAP = 20;

/**
 * Güvenli alan alt boşluğu (+ Android payı); en az `min` kadar.
 * `aboveKeyboard`: çubuk klavyenin hemen üstüne çıkıyorsa (klavyeyle birlikte kalkan alt sayfalar) klavye açıkken sabit
 * küçük bir boşluk döner. Sayfanın dibinde kalan çubuklarda verilmez: klavyeyle yüksekliği değişmemeli.
 */
export const useBottomInset = (min = 16, aboveKeyboard = false) => {
  const { bottom } = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  if (aboveKeyboard && keyboardHeight > 0) return KEYBOARD_OPEN_GAP;
  const isAndroid = Platform.OS === 'android';
  return Math.max(bottom + (isAndroid ? ANDROID_BOTTOM_EXTRA : 0), isAndroid ? Math.max(min, ANDROID_MIN_BOTTOM) : min);
};
