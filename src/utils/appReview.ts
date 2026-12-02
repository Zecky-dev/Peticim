import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import InAppReview from 'react-native-in-app-review';
import { showToast } from '@config/toastConfig';
import { fetchReviewConfig, readReviewConfig } from '@services/reviewConfigService';

// Uygulama içi değerlendirme isteği. Sistem (Apple/Google) kendi kotasıyla sınırlar; biz de
// kullanıcıyı bunaltmamak için ek bir bekleme süresi ve üst sınır uygularız.
//
// Not: Apple ve Google, kullanıcının gerçekten değerlendirme yapıp yapmadığını uygulamaya BİLDİRMEZ. Bu yüzden
// "değerlendirdi" bilgisi şuradan çıkarılır: kullanıcı ayarlardan kendisi "Uygulamayı Değerlendir"e bastıysa kesin
// değerlendirmiş sayılır (bir daha sorulmaz); otomatik istekler ise en çok MAX_AUTO_REQUESTS kez gösterilir.
// Bu bilgi cihazda tutulur; uygulama silinip yeniden kurulursa sıfırlanır.

const LAST_KEY = 'review_last_requested_at';
const DONE_KEY = 'review_done';
const COUNT_KEY = 'review_requested_count';
const MAX_AUTO_REQUESTS = 2;
const FAV_KEY = 'review_favorite_count';
const COOLDOWN_MS = 120 * 24 * 60 * 60 * 1000; // 120 gün
const FAVORITES_BEFORE_ASK = 5;

export type ReviewTrigger =
  | 'listing_created'
  | 'favorite_added'
  | 'listing_approved'
  | 'listing_resolved';

/**
 * Anlamlı bir başarıdan sonra (ilan oluşturma; 5. favoriye ekleme; ilan onay bildirimine dokunma;
 * ilanı sahiplendirildi/bulundu işaretleme) uygun olduğunda
 * değerlendirme penceresini açar. Hata, kullanıcı akışını asla bozmaz.
 */
export const maybeRequestReview = async (trigger: ReviewTrigger) => {
  try {
    if (!readReviewConfig().enabled) return;
    if (!InAppReview.isAvailable()) return;

    // Kullanıcı daha önce değerlendirdiyse (ayarlardan kendisi başlattıysa) ya da yeterince sorduysak sorma.
    if ((await AsyncStorage.getItem(DONE_KEY)) === '1') return;
    const asked = Number(await AsyncStorage.getItem(COUNT_KEY)) || 0;
    if (asked >= MAX_AUTO_REQUESTS) return;

    const last = Number(await AsyncStorage.getItem(LAST_KEY)) || 0;
    if (Date.now() - last < COOLDOWN_MS) return;

    if (trigger === 'favorite_added') {
      const count = (Number(await AsyncStorage.getItem(FAV_KEY)) || 0) + 1;
      await AsyncStorage.setItem(FAV_KEY, String(count));
      if (count < FAVORITES_BEFORE_ASK) return;
    }

    await AsyncStorage.setItem(LAST_KEY, String(Date.now()));
    await AsyncStorage.setItem(COUNT_KEY, String(asked + 1));
    await InAppReview.RequestInAppReview();
  } catch {
    // Değerlendirme penceresi açılamadı; sorun değil.
  }
};

/** Kullanıcı değerlendirmeyi kendisi başlattı: otomatik istekler bir daha gösterilmez. */
const markReviewDone = () => AsyncStorage.setItem(DONE_KEY, '1').catch(() => {});

// App Store'daki uygulama kimliği (App Store Connect > Uygulama Bilgileri > Apple Kimliği).
const APP_STORE_ID = '6841862746';
const ANDROID_PACKAGE = 'com.zeckydev.peticim';

/**
 * Kullanıcı ayarlardan "Uygulamayı Değerlendir"e bastığında çalışır. Otomatik isteğin aksine
 * bekleme süresi uygulanmaz.
 *
 * Önce mağazanın değerlendirme sayfası açılır: kullanıcı kendi isteğiyle bastığı için görünür bir tepki gerekir.
 * Sistem içi değerlendirme penceresi (StoreKit / Play In-App Review) burada güvenilmezdir: TestFlight ve test
 * sürümlerinde hiç görünmez, yayında da sistem kotası dolunca sessizce hiçbir şey yapmaz; yine de "başarılı" döner.
 * Mağaza açılamazsa (ör. uygulama henüz yayında değil) sistem penceresi denenir, o da olmazsa bilgi mesajı gösterilir.
 */
export const requestReviewFromSettings = async () => {
  const config = await fetchReviewConfig();
  if (!config.enabled) return;

  // Remote Config'teki adres önceliklidir; boşsa koddaki varsayılanlar kullanılır.
  const storeUrls =
    Platform.OS === 'android'
      ? [
          config.androidStoreUrl,
          `market://details?id=${ANDROID_PACKAGE}`,
          `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`,
        ]
      : [
          config.iosStoreUrl,
          `itms-apps://itunes.apple.com/app/id${APP_STORE_ID}?action=write-review`,
          `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`,
        ];

  for (const url of storeUrls) {
    if (!url) continue;
    try {
      await Linking.openURL(url);
      await markReviewDone();
      return;
    } catch {
      // Sıradaki adresi dene.
    }
  }

  try {
    if (InAppReview.isAvailable() && (await InAppReview.RequestInAppReview())) {
      await markReviewDone();
      return;
    }
  } catch {
    // Aşağıdaki mesaj gösterilir.
  }
  showToast({
    type: 'info',
    text1: 'Şu an açılamadı',
    text2: 'Değerlendirme sayfası şu anda açılamıyor, lütfen daha sonra tekrar dene.',
    duration: 'medium',
  });
};
