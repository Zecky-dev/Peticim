# 📊 HTTP Logger - Renkli & Detaylı HTTP İstek Loglama

React Native projenizde HTTP isteklerini açılıp kapanabilir şekilde, detaylı ve renkli olarak loglamak için oluşturulan system.

## ✨ Özellikler

✅ **Renkli Console Output** - Farklı HTTP metodları ve status kodları için renkli çıktı
✅ **Collapsible/Expandable** - Her HTTP isteği bir grup olarak gösterilir, içerde açıp kapanabilir
✅ **Detaylı Bilgiler** - Method, URL, parameters, body, response data, duration hepsi
✅ **Development Only** - Sadece `__DEV__` modda loglar, production'da otomatik kapalı
✅ **Customizable** - Hangi logları görmek istediğini seç, URL'leri exclude et
✅ **Performance Tracking** - Her request'in kaç ms sürdüğünü göster

## 🎯 Kurulum

Kurulum tamamlandı! Dosyalar otomatik olarak oluşturuldu:

- `src/utils/httpLogger.ts` - Ana logger kütüphanesi
- `src/utils/httpLoggerConfig.ts` - Konfigürasyon sistemi
- `src/api/client.ts` - Axios interceptor'larına entegre

## 🚀 Kullanım

### Temel Kullanım

Kurulum tamamlandı. `App.tsx`'te logger zaten aktif. Sadece istekleri yap ve konsolu aç!

```javascript
// iOS: ⌘D -> "Show Remote JS Debugger"
// Android: Ctrl+M veya Cmd+M -> "Toggle Inspector"
```

### Özel Konfigürasyon

İsterseniz `App.tsx`'te konfigurasyonu değiştirebilirsiniz:

```typescript
import { configureHttpLogger } from '@utils/httpLoggerConfig';

// Başlangıçta
configureHttpLogger({
  enabled: __DEV__, // Sadece development
  showRequestBody: true, // Request body'si göster
  showResponseData: true, // Response data'sı göster
  showHeaders: false, // Headers'ı gizle (sensitive bilgiler için)
  excludeUrls: ['/health', '/ping'], // Bu URL'leri loglama
  excludeMethods: [], // Belirli metodları exclude et
  maxDataLength: 2000, // Büyük data'ları truncate et
});
```

## 📋 Konsol Çıktısı Örneği

### Başarılı POST İsteği

```
▼ 📤 [HTTP REQUEST] POST | https://api.example.com/auth/login | 10:30:45
  URL: https://api.example.com/auth/login
  Method: POST
  ▼ 📦 Request Body:
    {
      "email": "user@example.com",
      "password": "secure123"
    }

▼ ✅ [HTTP RESPONSE] POST | 200 | https://api.example.com/auth/login | 10:30:46 | ⏱️ 1234ms
  Status: 200 OK
  Duration: 1234ms
  ▼ 📥 Response Data:
    {
      "success": true,
      "token": "eyJhbGciOiJIUzI1NiIs...",
      "user": {
        "id": "123",
        "email": "user@example.com",
        "name": "John Doe"
      }
    }
```

### GET İsteği Query Parameters ile

```
▼ 📤 [HTTP REQUEST] GET | https://api.example.com/listings | 10:31:00
  URL: https://api.example.com/listings?page=1&limit=10
  Method: GET
  ▼ 📂 Query Parameters:
    page: 1
    limit: 10

▼ ✅ [HTTP RESPONSE] GET | 200 | https://api.example.com/listings | 10:31:01 | ⏱️ 456ms
  Status: 200 OK
  Duration: 456ms
  ▼ 📥 Response Data:
    {
      "success": true,
      "listings": [...],
      "total": 150
    }
```

### Hata Durumu

```
▼ ❌ [HTTP ERROR] POST | 400 | https://api.example.com/auth/login | 10:32:15 | ⏱️ 789ms
  ▼ 📍 Error Response:
    Status Code: 400
    Status Text: Bad Request
    ▼ 📥 Error Details:
      {
        "success": false,
        "message": "Invalid email or password",
        "errors": {
          "email": "Email format is invalid"
        }
      }
```

## 🎨 Renkli Çıktı Açıklaması

| Sembol | Anlamı | Renk |
|--------|--------|------|
| 📤 | HTTP Request başlangıcı | Cyan |
| ✅ | HTTP Response başarılı | Yeşil |
| ❌ | HTTP Error | Kırmızı |
| 📂 | Query Parameters | Cyan |
| 📦 | Request Body | Cyan |
| 📥 | Response Data | Cyan |
| 🔐 | Headers | Cyan |
| ⏱️ | Duration | Sarı |

### Metod Renkleri

- **GET** → Mavi
- **POST** → Yeşil
- **PUT** → Sarı
- **DELETE** → Kırmızı
- **PATCH** → Magenta

### Status Kodları

- **2xx (Success)** → Yeşil
- **3xx (Redirect)** → Sarı
- **4xx (Client Error)** → Kırmızı
- **5xx (Server Error)** → Kırmızı

## 🔒 Security & Privacy

- ✅ **Sensitive Headers Masked** - Authorization, Cookie gibi başlıklar `***masked***` gösterilir
- ✅ **Development Only** - Production'da loglar kapalı (debugger'da bile açılmaz)
- ✅ **No PII by Default** - Kişisel bilgileri manuel olarak göremezsin, showHeaders: false
- ✅ **Customizable** - Ne görmek istediğini eksiksiz kontrol et

## 🛠️ İleri Özellikler

### URL Exclude Etme

Spam bir URL'yi loglama dışında bırakmak:

```typescript
configureHttpLogger({
  excludeUrls: [
    '/health',
    '/ping', 
    '/metrics',
    '/analytics',
    '/tracking'
  ]
});
```

### Metod Exclude Etme

Sadece GET isteklerini görmek:

```typescript
configureHttpLogger({
  excludeMethods: ['POST', 'PUT', 'DELETE']
});
```

### Büyük Data'ları Truncate Etme

Çok büyük response'ları kırpıp göster:

```typescript
configureHttpLogger({
  maxDataLength: 500 // 500 karakterden sonra truncate et
});
```

## 📱 Debugger'ları Açma

### iOS

1. Simülatörde çalışıyorsan: `⌘D` (Command + D)
2. Seç: "Show Remote JS Debugger"
3. Chrome DevTools açılıyor → Console tab'a git

### Android

1. `Ctrl+M` (Windows) veya `Cmd+M` (Mac)
2. Seç: "Toggle Inspector" veya "Open Debugger"
3. React Native Debugger veya Chrome açılıyor

### Web/Expo

- Chrome DevTools: `F12`
- DevTools → Console tab'a git

## 🐛 Sorun Giderme

### Hiç log görmüyorum
- ✅ `__DEV__` modda olduğundan emin ol
- ✅ Debugger'ı açtığından emin ol
- ✅ Production build değilsin emin ol

### Log'lar çok uzun görünüyor
- ✅ `maxDataLength` kısalt
- ✅ `showResponseData: false` yap
- ✅ Belirli URL'leri exclude et

### Sensitive bilgiler görünüyor
- ✅ `showHeaders: false` yap
- ✅ `showRequestBody: false` yap

## 📚 Dosya Yapısı

```
src/utils/
├── httpLogger.ts           # Ana logger kütüphanesi
├── httpLoggerConfig.ts     # Konfigürasyon sistemi
└── HTTP_LOGGER_EXAMPLES.ts # Kullanım örnekleri
```

## 🤝 Katkıda Bulunma

Logger'ı geliştirmek istiyorsan `httpLogger.ts` dosyasını düzenle:

- Yeni renkler ekle
- Formatlamayı değiştir
- Yeni bilgiler ekle (cookies, timing, vb)

## 📝 Notlar

- Logger sadece development'ta aktif (security için)
- Sentry ile birlikte çalışır (hata raporlamada)
- Network inspector'ı ile birlikte kullan daha detaylı bilgi için

Happy debugging! 🚀
