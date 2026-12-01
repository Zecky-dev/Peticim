import { Alert, Linking } from 'react-native';
import { showToast } from '@config/toastConfig';

/** Telefon numarasını uluslararası biçime çevirir (905xxxxxxxxx). */
export const toInternationalPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('90') ? digits : `90${digits}`;
};

/** Numarayı arama uygulamasında açar. */
export const callPhone = (phone?: string) => {
  if (!phone) {
    Alert.alert('Telefon numarası bulunamadı.');
    return;
  }
  Linking.openURL(`tel:+${toInternationalPhone(phone)}`).catch(() =>
    Alert.alert('Hata', 'Arama başlatılamadı.'),
  );
};

/** Verilen mesajla WhatsApp sohbetini açar. */
export const openWhatsapp = (phone: string | undefined, message: string) => {
  if (!phone) {
    Alert.alert('Telefon numarası bulunamadı.');
    return;
  }
  Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`).catch(
    () =>
      Alert.alert(
        'Hata',
        'Mesaj gönderilemedi. Lütfen Whatsapp uygulamasının yüklü ve güncel olduğundan emin olun.',
        [{ text: 'Tamam' }],
      ),
  );
};

/** E-posta uygulamasını verilen adrese açar (isteğe bağlı konu ile). */
export const sendEmail = (address: string, subject?: string) => {
  const url = subject
    ? `mailto:${address}?subject=${encodeURIComponent(subject)}`
    : `mailto:${address}`;
  Linking.openURL(url).catch(() =>
    showToast({
      type: 'error',
      text1: 'Hata',
      text2: 'E-posta gönderimi sırasında bir hata oluştu.',
    }),
  );
};
