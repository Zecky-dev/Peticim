# Yarın için yapılacaklar: Peticim'i toparlama ve refactor planı

Bu liste üç projenin (mobil `Peticim/`, API `Peticim-API/`, web `peticim-landing/`) bugünkü durumuna bakılarak hazırlandı.
Sıra önemli: yukarıdan aşağı gidersen riskli işler önce, büyük refactor sonra gelir.

---

## 0. Sabah ilk iş: güvenlik (≈ 45 dk)

- [ ] **Admin şifresini değiştir.** `Test123.` şifresi sohbette paylaşıldı; zayıf ve açıkta.
- [ ] **`.p8` APNs anahtarını mobil proje kökünden çıkar** (`Peticim/AuthKey_JTN5A894KW.p8`). Şifre yöneticisine/şifreli yedeğe taşı. `.gitignore`'a `*.p8` eklendi, ama dosya klasörde durmamalı.
- [ ] **Dev Admin SDK anahtarını proje dışına taşı** (`peticim-landing/peticimtest-firebase-adminsdk-…json`). Ignore kuralı eklendi; yine de repo klasöründe tutma. Prod anahtarı asla repoya girmesin.
- [ ] **`.env` dosyaları Git'te değil mi?** Üç projede de `git ls-files | grep -i env` ile doğrula.
- [ ] **Firestore kuralları prod'a deploy edildi mi?** Hafızadaki son bilgi: prod kuralları `if true` (tamamen açık). Önce `peticimtest`'te dene, sonra `peticim-63541`'e deploy et:
  `firebase deploy --only firestore:rules --project <proje>`
- [ ] **Canlı ortam değişkenleri (Vercel vb.):** `NEXT_PUBLIC_ADMIN_PATH` (tahmin edilmesi zor bir yol), `FIREBASE_SERVICE_ACCOUNT_KEY`. Eksikse panel `/admin`'de açık kalır.
- [ ] **Mobilde 84 değişmiş dosya commitlenmemiş.** Anlamlı parçalara bölüp commitle; refactor'a temiz başla.

## 1. Web / admin (`peticim-landing/`)

Önce build'i güvenilir yap, sonra özellik ekle.

- [x] **`next.config.mjs`: `ignoreBuildErrors` ve `ignoreDuringBuilds` kapatıldı.** ESLint (v8 + `eslint-config-next`) kuruldu, `.eslintrc.json` eklendi; lint ve tip kontrolü temiz. `npm run check` (lint + tip + build) eklendi.
- [x] **Üretim derlemesi denendi** (ayrı `.next-build` klasöründe, `NEXT_DIST_DIR`): build geçiyor; gizli adres, 404, auth kapısı, başlıklar üretim modunda doğrulandı. **Hâlâ yapılacak:** `.env.production`'da `NEXT_PUBLIC_ADMIN_PATH` yok; build sırasında tanımlanmalı (build-time değişken).
- [x] Eski statik dosyalar silindi (`index.html`, `script.js`, `style.css`, `logo.png`, `styles/`).
- [x] Paket adı `peticim-web`; `pnpm-lock.yaml` silindi (npm kullanılıyor).
- [x] Kullanılmayan 36 shadcn bileşeni, 3 öksüz dosya ve ~43 npm paketi kaldırıldı.
- [x] Next.js 14.2.16 → **14.2.35** (14.2.25 öncesindeki middleware yetki atlatma açığı dahil güvenlik yamaları). 15'e geçiş ayrı iş.
- [x] **`/api/fcm-token` silindi** (mobil token'ı doğrudan Firestore'a yazıyor, rotayı hiçbir yer çağırmıyordu).
- [x] Deneme sınırı artık Upstash Redis destekli (async; `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` tanımlıysa Redis, yoksa bellek içi). **Canlıda bu iki değişkeni tanımla** (ücretsiz Upstash hesabı yeterli).
- [x] Giriş denemesi sınırı **sunucuya taşındı**: şifre artık `POST /api/admin/login` ile sunucuda doğrulanıyor; 15 dakikada e-posta başına 5, IP başına 10 başarısız deneme, sayaçlar sunucuda (Redis/bellek). Oturum çerezi yalnızca bu yoldan veriliyor, eski `POST /api/admin/session` kapatıldı. Tarayıcı `signInWithCustomToken` ile Firebase oturumunu açıyor. 2 adımlı doğrulama (TOTP) kararı hâlâ bekliyor.
- [ ] Admin veri katmanı tüm kullanıcı/ilanları tarayıcıya çekiyor: sayfalama ve sunucu tarafı sorgu planı. (Dashboard'daki grafik tembel yükleniyor: ilk yükleme 347 → 252 kB.)
- [x] Vitest kuruldu, 32 test: middleware kapısı (gizli yol, 404, yönlendirme), gizli adres yardımcısı, sınırlayıcı (bellek + Redis + fail-open), duyuru kitlesi, biçimlendirme. `npm run check` = lint + tip + test + build. **Eksik:** oturum/duyuru rotalarının Firebase'e bağlı uçtan uca testleri (emülatör gerekir).

## 2. Mobil uygulama (`Peticim/`)

- [ ] **Büyük dosyaları böl:**
  - `screens/AddAdoption/AddAdoption.tsx` (1325 satır): form adımları, fotoğraf seçici, konum seçici ayrı bileşenlere; mantık `useAddAdoption` hook'una.
  - `screens/AdoptionDetails/AdoptionDetails.tsx` (698), `screens/Adoptions/Adoptions.tsx` (517).
  - `App.tsx` (451): navigasyon, başlangıç kurulumu ve sürüm kontrolünü ayrı dosyalara.
  - Kural (hafızadan): ortak bileşen `components/` içinde (kendi klasöründe `Bileşen.tsx`, `.style.ts`, `index.ts`); ekrana özgü olan ekran klasöründe.
- [ ] **TypeScript:** 12 hata var (`GOOGLE_WEB_CLIENT_ID` `@env` tipi, `detail.notification` null olabilir…). Önce bunları sıfırla, sonra ~108 `any` kullanımını azalt.
- [ ] 58 `console.log/error` → tek bir `logger` yardımcısı (Sentry'ye bağlı, üretimde sessiz).
- [ ] **Test altyapısı:** `jest.config.js` var ama hiç test yok. `listingService`, `validationSchemas`, yardımcı fonksiyonlar için başla.
- [ ] Çift kilit dosyası (`package-lock.json` + `yarn.lock`): birini seç.
- [ ] Onboarding `AsyncStorage` anahtarı tutarsız: `onboarding_completed` (App.tsx) ve `@onboarding_completed` (Onboarding.tsx). Tek bir sabite topla.
- [ ] Remote Config anahtar uyuşmazlığı: `minimum_required_app_version` (varsayılan) ↔ `minimum_app_version` (hook).
- [ ] **Bildirim yönlendirmesi:** `handleNotificationAction` `actionType`'a bakıyor ama her zaman ilan listesine gidiyor. `announcement`, `listing_approved/rejected` için doğru ekrana yönlendir.
- [ ] **iOS push doğrulaması:** Xcode'da Push Notifications yeteneği, gerçek iPhone'da "Test: yalnızca ben" denemesi, ses. (Kod hazır, cihazda test edilmedi.)
- [ ] `/auth/sendVerificationEmail` ve `/auth/sendPasswordResetEmail` çağrıları API'de yok (aşağıya bak).
- [ ] README'yi güncelle.

## 3. API (`Peticim-API/`)

- [ ] **Eksik rotalar:** mobil `/auth/sendVerificationEmail` ve `/auth/sendPasswordResetEmail` çağırıyor, API'de `/auth` yok (yalnızca `/api/image` ve `/api/location`). Ya ekle ya da Firebase Auth'un kendi e-posta fonksiyonlarına geç (`sendEmailVerification`, `sendPasswordResetEmail`).
- [ ] **Görsel endpoint'lerinde:** token doğrulanıyor ama gövdedeki `userId` token'daki uid ile karşılaştırılmıyor. Eşleştir.
- [ ] Kullanılmayan kod/bağımlılık: `controllers/listingController.js` (rotası yok), `nodemailer`, `ngrok`. README hâlâ MongoDB diyor.
- [ ] Girdi doğrulama (zod/joi), `helmet`, kısıtlı CORS, hız sınırı, merkezi hata yönetimi.
- [ ] Test (şu an `npm test` boş): `supertest` ile görsel yükleme/silme ve konum rotaları.

## 4. Veri ve Firebase

- [ ] Kural testleri: Firebase emülatörü + `@firebase/rules-unit-testing` (kök klasörde `firestore-debug.log` var, emülatör çalıştırılmış).
- [ ] `firestore.indexes.json` güncel mi kontrol et.
- [ ] İlan onay/ret kaydı: `reviewedAt` ve `reviewedBy` alanları (şu an kim, ne zaman bilinmiyor; silinen ilan iz bırakmıyor).
- [ ] Dev veritabanındaki test verilerini temizle: `node scripts/seed-dummy-listings.mjs --remove` (peticim-landing içinde, anahtar yolu ile).
- [ ] Yedekleme / dışa aktarma stratejisi (Firestore export zamanlaması).

## 5. Panel özellik paketi (isteğe bağlı, refactor'dan sonra)

- [ ] Yönetici işlem geçmişi (onay, ret, silme, yasaklama kaydı).
- [ ] Analiz sayfası: tarih aralıklı grafikler, tür/şehir dağılımı, rapor nedenleri.
- [ ] CSV dışa aktarma (ilanlar, kullanıcılar, raporlar).
- [ ] Duyuru: şehir/tür segmentleri, zamanlama, mobilde doğru ekrana yönlendirme.

## 6. Genel

- [ ] CI (GitHub Actions): üç repoda lint + tip kontrolü + test.
- [ ] Ortam değişkenleri tablosu (dev/prod, hangi projede ne gerekli) tek bir belgede.
- [ ] Sentry: web panele de eklemek isteğe bağlı.

---

### Önerilen gün planı

1. **0. bölüm** (güvenlik) → öğleden önce bitir.
2. **1. bölümde build'i yeşile çevir** (hata gizlemeyi kapat, üretim derlemesini dene).
3. **2. bölümde TypeScript hatalarını sıfırla**, sonra `AddAdoption.tsx`'i böl.
4. **API'deki eksik `/auth` rotaları** ve güvenlik düzeltmeleri.
5. Zaman kalırsa test altyapısı ve CI.
