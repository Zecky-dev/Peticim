import { Linking, Platform } from 'react-native';
import { showToast } from '@config/toastConfig';

export type MapTarget = {
  latitude?: number;
  longitude?: number;
  /** Koordinat yoksa aranacak adres metni (ör. "Kadıköy, İstanbul"). */
  query: string;
  /** Haritada işaretin yanında görünen ad. */
  label?: string;
};

const hasCoords = (t: MapTarget) =>
  typeof t.latitude === 'number' &&
  typeof t.longitude === 'number' &&
  !(t.latitude === 0 && t.longitude === 0);

export const mapUrls = (t: MapTarget) => {
  const q = encodeURIComponent(t.query);
  const label = encodeURIComponent(t.label ?? t.query);
  const ll = hasCoords(t) ? `${t.latitude},${t.longitude}` : null;
  return {
    apple: ll
      ? `https://maps.apple.com/?ll=${ll}&q=${label}`
      : `https://maps.apple.com/?q=${q}`,
    google: ll
      ? `https://www.google.com/maps/search/?api=1&query=${ll}`
      : `https://www.google.com/maps/search/?api=1&query=${q}`,
    // Android: sistem, kurulu harita uygulamalarından seçim yaptırır.
    android: ll ? `geo:${ll}?q=${ll}(${label})` : `geo:0,0?q=${q}`,
  };
};

export type MapProvider = 'apple' | 'google' | 'system';

/** Konumu seçilen harita uygulamasında açar; açılamazsa kullanıcıya haber verir. */
export const openInMaps = async (t: MapTarget, provider: MapProvider) => {
  const urls = mapUrls(t);
  const url =
    provider === 'apple'
      ? urls.apple
      : provider === 'google'
      ? urls.google
      : Platform.OS === 'android'
      ? urls.android
      : urls.apple;
  try {
    await Linking.openURL(url);
  } catch {
    try {
      await Linking.openURL(urls.google); // son çare: tarayıcıda Google Haritalar
    } catch {
      showToast({
        type: 'error',
        text1: 'Harita açılamadı',
        text2: 'Konum şu anda haritada açılamıyor, lütfen tekrar dene.',
      });
    }
  }
};
