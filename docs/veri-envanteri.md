# Peticim – Veri ve Hizmet Sağlayıcı Envanteri

**Hazırlanma tarihi:** 18 Kasım 2026
**Kapsam:** `Peticim` (React Native uygulaması), `Peticim-API` (Express/Vercel) ve `peticim-landing` (Next.js, admin paneli) kaynak kodu.
**Yöntem:** Bu envanter, kodun gerçek davranışından çıkarılmıştır. Koddan doğrulanamayan her bilgi **[DOĞRULANAMADI]** ile işaretlidir ve tahmin edilmemiştir. İç kullanım dokümanıdır, yayınlanmaz.

## 1. Veri envanteri

| # | Veri kategorisi | Veri | Kaynak / toplama yöntemi | İşleme amacı | Hukuki sebep (KVKK m.5) | Aktarılan taraf | Saklama süresi |
|---|---|---|---|---|---|---|---|
| 1 | Kimlik | Ad, soyad | Kayıt formu; Google ile girişte Google hesabı | Hesap ve ilan sahibini tanıma | m.5/2-c (sözleşme) | Firebase (Firestore, Auth) | Hesap silinene kadar. Otomatik süre yok. |
| 2 | İletişim | E-posta | Kayıt formu; Google hesabı | Giriş, e-posta doğrulama, şifre sıfırlama, iletişim | m.5/2-c | Firebase Auth e-posta gönderimi; Firestore | Hesap silinene kadar |
| 3 | Doğrulama | Şifre | Kayıt formu | Giriş | m.5/2-c | Yalnızca Firebase Authentication. Firestore'a yazılmaz (kodda doğrulandı). | Hesap silinene kadar |
| 4 | Profil | Profil fotoğrafı (URL, publicId) | Kullanıcı yüklemesi veya Google profil fotoğrafı | Profil gösterimi | m.5/2-c | Cloudinary (API üzerinden), Firestore | Hesap silinene kadar. Eski fotoğraf yeni yüklemede silinir (kodda doğrulandı). |
| 5 | Profil | Telefon, adres (profilde kayıtlı) | Hesap Bilgileri ekranı (isteğe bağlı) | İlan oluştururken önceden doldurma | m.5/2-c | Firestore | Hesap silinene kadar |
| 6 | İlan | Başlık, açıklama, tür, cins, yaş, aşı/kısırlaştırma | İlan formu | İlan yayını | m.5/2-c; kullanıcının alenileştirmesi m.5/2-d | Firestore; herkese açık | İlan silinene kadar |
| 7 | İlan | İlan fotoğrafları (en fazla 5) | Galeri veya kamera | İlan yayını | m.5/2-c; m.5/2-d | Peticim-API (Vercel) → Cloudinary; herkese açık URL | İlan silinene kadar (kullanıcı silince Cloudinary klasörü silinir). |
| 8 | İlan | İlan telefonu | İlan formu | Alıcının ilan sahibine WhatsApp ile ulaşması | m.5/2-c; m.5/2-d | Firestore; herkese açık. İletişimde WhatsApp'a yönlendirme (`wa.me`). | İlan silinene kadar |
| 9 | Konum | İlan konumu: il, ilçe, mahalle, **enlem/boylam**, geohash, biçimlendirilmiş adres | (a) "Konumumu Al": cihaz GPS'i + Nominatim ters geocoding, **tam koordinat ve sokak düzeyinde adres**. (b) Elle seçim: mahalle merkezi (Nominatim arama). | İlanın bölgede gösterilmesi, yakınlık sorgusu | m.5/2-c; m.5/2-d | Firestore (herkese açık); OpenStreetMap Nominatim | İlan silinene kadar |
| 10 | Konum | Anlık cihaz konumu ("Yakınımdaki ilanlar") | Cihaz GPS'i (izin gerekli) | 5 km çevredeki ilanları listeleme | m.5/2-c (kullanıcının talep ettiği özellik) | Nominatim (ters geocoding, tam koordinat); Firestore'a geohash aralığı sorgusu olarak. **Kalıcı saklanmaz.** | Saklanmaz (sorgu anında) |
| 11 | Kullanım | Favoriler (ilan ID listesi) | Favori düğmesi | Favori listesi | m.5/2-c | Firestore | Hesap silinene kadar |
| 12 | Kullanım | İlan raporu: raporlayan UID, neden, serbest metin, zaman | Rapor formu | Güvenli sahiplendirme, moderasyon | m.5/2-f (meşru menfaat), m.5/2-ç | Firestore (`ListingReports`) | İlan silinince rapor alt koleksiyonu admin tarafından silinir. Başka otomatik süre yok. |
| 13 | Hesap durumu | Rol, `isBanned`, `bannedAt`, `createdAt`, `lastLoginAt`, `privacyPolicyAccepted(+At)` | Sistem / admin paneli | Yetkilendirme, kısıtlama, onay kaydı | m.5/2-f, m.5/2-ç | Firestore | Hesap silinene kadar |
| 14 | Cihaz | FCM bildirim jetonu | Cihaz → Firebase Messaging; girişte `Users.fcmToken`'a yazılır | Bildirim gönderme | m.5/2-c, m.5/2-f | Firebase Cloud Messaging; Firestore. Çıkış yapınca **silinmez** (kodda doğrulandı). | Sonraki girişte üzerine yazılır; hesap silinene kadar kalır. |
| 15 | İşlem güvenliği | Hata/çökme olayları (cihaz modeli, OS, uygulama sürümü, stack, **bazı olaylarda e-posta, UID, ilan verisi, rapor metni**) | Sentry SDK | Hata tespiti | m.5/2-f | Sentry (AB/Almanya ingest) | **[DOĞRULANAMADI]** Sentry proje ayarı. |
| 16 | İşlem güvenliği | Oturum kaydı (Session Replay) | Sentry SDK, oturumların %10'u, hatalı oturumların %100'ü; SDK varsayılanı: tüm metin, görsel ve vektörler maskeli | Hata nedenini görme | m.5/2-f | Sentry | **[DOĞRULANAMADI]** |
| 17 | Teknik | IP adresi, istek metaverisi | Vercel (API), Firebase, Cloudinary, OSM, Google Maps sunucuları; bağlantı gereği | Hizmet sunumu, güvenlik | m.5/2-f | İlgili sağlayıcı | Sağlayıcı günlük ayarları **[DOĞRULANAMADI]**. Peticim-API kodu IP/istek içeriği kaydetmiyor (yalnızca hata mesajı `console.error`). |
| 18 | Ödeme / reklam / analitik | – | Uygulamada reklam, ödeme, Firebase Analytics, davranışsal analitik SDK'sı **bulunmuyor** | – | – | – | – |

Özel nitelikli kişisel veri: Kodda toplanan hiçbir alan özel nitelikli kişisel veri kategorisinde değildir. Ancak ilan açıklaması ve rapor metni serbest metindir; kullanıcı bu alanlara kendi inisiyatifiyle ek bilgi yazabilir.

## 2. Hizmet sağlayıcı envanteri

| Hizmet | Kullanım amacı | Aktarılan veriler | Rol (değerlendirme) | Barındırma bölgesi | Yurt dışı aktarım durumu |
|---|---|---|---|---|---|
| Google Firebase Authentication | E-posta/şifre ve Google girişi, doğrulama ve sıfırlama e-postaları | E-posta, ad, şifre (hash'li, Google yönetir), UID | Veri işleyen | **[DOĞRULANAMADI]** (Auth için bölge seçilemez, Google altyapısı) | Aktarım olması muhtemel |
| Google Firestore | Kullanıcı, ilan, rapor verisi | Tablo 1'deki tüm kayıtlı veriler | Veri işleyen | **eur3** (Avrupa çok bölgeli), `firebase.json` ile doğrulandı | Veri AB'de; Google'ın ABD merkezli kuruluşlarından erişim ihtimali hukuki olarak değerlendirilmeli |
| Firebase Cloud Messaging / Remote Config | Bildirim, uygulama ayarı | FCM jetonu, cihaz bilgisi | Veri işleyen | **[DOĞRULANAMADI]** | Muhtemel |
| Google Sign-In | Google ile giriş | Ad, e-posta, profil fotoğrafı, ID token | Google: kendi hesap hizmeti için bağımsız veri sorumlusu | Google | Muhtemel |
| Google Maps (Android, react-native-maps) | Harita gösterimi | Cihaz IP'si, harita bölgesi talebi | Google: bağımsız veri sorumlusu olabilir | Google | Muhtemel. iOS'ta Google Maps kullanımı **[DOĞRULANAMADI]** |
| Cloudinary | Fotoğraf barındırma | Fotoğraflar (ve içerdiği olası metadata) | Veri işleyen | **[DOĞRULANAMADI]** (hesap bölgesi) | Muhtemel |
| Sentry | Hata ve oturum kaydı | Bkz. envanter 15–16 | Veri işleyen | AB (Almanya) ingest (`ingest.de.sentry.io`) | Şirket ABD merkezli; erişim ihtimali hukuki olarak değerlendirilmeli |
| Vercel | Peticim-API barındırma | Fotoğraf dosyaları, ID token, istek IP'si | Veri işleyen | `vercel.json` içinde bölge belirtilmemiş; **[DOĞRULANAMADI]** (Vercel varsayılanı ABD olabilir) | Muhtemel |
| OpenStreetMap / Nominatim | Koordinattan adres, adresten koordinat | **Cihazdan doğrudan**: tam koordinat veya mahalle/ilçe/il adı; IP | Bağımsız veri sorumlusu (OpenStreetMap Foundation, Birleşik Krallık) | Birleşik Krallık/AB **[DOĞRULANAMADI]** | Aktarım var |
| TürkiyeAPI | İl/ilçe/mahalle listeleri | Yalnızca il/ilçe ID'leri. Peticim-API üzerinden, kullanıcı verisi iletilmez. | Veri işleyen değil, açık veri servisi | Türkiye **[DOĞRULANAMADI]** | Kişisel veri aktarılmıyor |
| WhatsApp (Meta) | İlan sahibine iletişim (kullanıcı `wa.me` bağlantısını açar) | İlan telefonu, hazır mesaj metni | Meta, kendi hizmeti için bağımsız veri sorumlusu. Peticim'den veri akışı yok, kullanıcı uygulamayı değiştirir. | – | Kullanıcının kendi tercihi |
| Vercel Analytics (yalnızca web sitesi) | Web sitesi ziyaret ölçümü | Web ziyaretçi verisi | – | – | **Mobil uygulamada yok**; web sitesi gizlilik bildirimi ayrıdır. |

**Listeye alınmayanlar (kodda kullanım kanıtı yok):** Apple ile Giriş (yalnızca arayüzde yer tutucu düğme, entegrasyon yok), Firebase Crashlytics (Android Gradle eklentisi var, `@react-native-firebase/crashlytics` paketi yok), Firebase Analytics, reklam SDK'ları, `nodemailer` (API'de bağımlılık var, kodda çağrısı bulunamadı).

## 3. Silme davranışı (koddan doğrulanan)

| Veri | Kullanıcı ilanı silince | Hesap silme |
|---|---|---|
| İlan belgesi (Firestore) | Silinir | Otomatik akış **yok** |
| İlan fotoğrafları (Cloudinary klasörü) | Silinir (`/image/delete`) | Otomatik akış yok |
| Raporlar (`ListingReports`) | Kullanıcı silince **silinmez**; admin silince silinir | – |
| `Users` belgesi | – | Otomatik akış **yok** (uygulamada, API'de ve admin panelinde kullanıcı silme yok; admin yalnızca yasaklar) |
| Firebase Authentication hesabı | – | Silme akışı **yok** |
| Profil fotoğrafı (Cloudinary) | – | Otomatik akış yok |
| FCM jetonu | – | `Users` belgesiyle birlikte kalır |
| Favoriler | – | `Users` belgesinde kalır |

Sonuç: Uygulamada **hesap silme işlevi bulunmuyor**; silme talebi bugün yalnızca elle (Firebase Console ve Cloudinary üzerinden) yerine getirilebilir.

## 4. Doğrulanması gerekenler

Bkz. rapor ve gizlilik politikasındaki yer tutucular.
