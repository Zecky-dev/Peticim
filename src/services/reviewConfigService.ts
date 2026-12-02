import { rc } from './firebase';

// Tek bir JSON parametresi: {"enabled": true, "ios_store_url": "", "android_store_url": ""}
const REVIEW_CONFIG_KEY = 'review_config';
// Değişiklikler birkaç dakikada yansısın; Firebase'in fetch sınırına takılmamak için 0 değil 3 dk.
const REVIEW_FETCH_INTERVAL_SEC = 3 * 60;

export type ReviewConfig = {
  enabled: boolean;
  iosStoreUrl: string | null;
  androidStoreUrl: string | null;
};

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** Anlık (son etkinleştirilen) değeri okur; ağ beklemez. Bozuk JSON'da varsayılan (açık, adres yok) döner. */
export const readReviewConfig = (): ReviewConfig => {
  try {
    const raw = JSON.parse(rc.getString(REVIEW_CONFIG_KEY));
    return {
      enabled: raw?.enabled !== false,
      iosStoreUrl: str(raw?.ios_store_url),
      androidStoreUrl: str(raw?.android_store_url),
    };
  } catch {
    return { enabled: true, iosStoreUrl: null, androidStoreUrl: null };
  }
};

/** Remote Config'i (3 dk önbellekle) yenileyip değerlendirme ayarlarını döner. Hata olursa eldeki değerler kullanılır. */
export const fetchReviewConfig = async (): Promise<ReviewConfig> => {
  try {
    await rc.fetch(__DEV__ ? 0 : REVIEW_FETCH_INTERVAL_SEC);
    await rc.activate();
  } catch {
    // Çevrimdışı olabilir; son değerlerle devam.
  }
  return readReviewConfig();
};
