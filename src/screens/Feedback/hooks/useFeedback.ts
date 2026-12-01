import { useState } from 'react';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import type { Asset } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { sendFeedback, type FeedbackCategory } from '@services/feedbackService';
import { showToast } from '@config/toastConfig';
import { useLoading } from '@context/LoadingContext';
import { useImagePicker } from '@hooks/useImagePicker';
import { getAppVersion } from '@utils/appVersion';
import { showErrorToast } from '@utils/errors';
import type { AppNavigation } from 'types/navigation';

export const MAX_FEEDBACK_PHOTOS = 3;
export const MIN_MESSAGE_LENGTH = 10;
export const MAX_MESSAGE_LENGTH = 2000;

const PICK_OPTIONS = {
  mediaType: 'photo',
  maxHeight: 1280,
  maxWidth: 1280,
  quality: 0.7,
} as const;

const safe = (read: () => string) => {
  try {
    return read();
  } catch {
    return '';
  }
};

/**
 * İşletim sistemi sürümü: iOS'ta "27.2.1", Android'de "15 (API 35)". Android'de `Platform.Version` SDK (API) seviyesidir
 * (35), kullanıcının bildiği sürüm numarası (15) değildir; ikisi birlikte yazılır.
 */
const readOsVersion = () => {
  const system = safe(() => DeviceInfo.getSystemVersion());
  if (Platform.OS === 'android') {
    return system ? `${system} (API ${Platform.Version})` : `API ${Platform.Version}`;
  }
  return system || String(Platform.Version);
};

/** Cihaz bilgisi: sorunu yeniden üretebilmek için e-postaya eklenir. Okunamayan alan boş geçilir. */
const collectDeviceInfo = () => ({
    platform: Platform.OS === 'ios' ? ('ios' as const) : ('android' as const),
    osVersion: readOsVersion(),
    appVersion: getAppVersion(),
    buildNumber: safe(() => DeviceInfo.getBuildNumber()),
    deviceModel: safe(() => DeviceInfo.getModel()),
    locale: Intl.DateTimeFormat().resolvedOptions().locale,
});

/** Geri bildirim formu: kategori, mesaj, fotoğraflar ve gönderim. */
export const useFeedback = () => {
  const navigation = useNavigation<AppNavigation>();
  const { showLoading, hideLoading } = useLoading();
  const { pickFromLibrary, pickFromCamera } = useImagePicker();
  const [category, setCategory] = useState<FeedbackCategory>('other');
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState<Asset[]>([]);
  const [sourceSheetVisible, setSourceSheetVisible] = useState(false);

  const remaining = MAX_FEEDBACK_PHOTOS - photos.length;
  const canSend = message.trim().length >= MIN_MESSAGE_LENGTH;

  const openSourceSheet = () => {
    if (remaining > 0) setSourceSheetVisible(true);
  };

  const pick = async (source: 'camera' | 'gallery') => {
    if (remaining <= 0) return;
    // Alt sayfa kapanma animasyonu bitmeden sistem seçicisi açılırsa iOS'ta açılmayabilir.
    setSourceSheetVisible(false);
    await new Promise<void>(resolve => setTimeout(resolve, 350));
    const picked =
      source === 'camera'
        ? await pickFromCamera({ ...PICK_OPTIONS, saveToPhotos: false })
        : await pickFromLibrary({ ...PICK_OPTIONS, selectionLimit: remaining });
    if (picked?.length) {
      setPhotos(prev => [...prev, ...picked].slice(0, MAX_FEEDBACK_PHOTOS));
    }
  };

  const removePhoto = (index: number) =>
    setPhotos(prev => prev.filter((_, i) => i !== index));

  const send = async () => {
    if (!canSend) return;
    try {
      showLoading();
      await sendFeedback(
        { message: message.trim(), category, ...collectDeviceInfo() },
        photos,
      );
      showToast({
        type: 'success',
        text1: 'Teşekkürler',
        text2: 'Geri bildiriminiz bize ulaştı.',
      });
      navigation.goBack();
    } catch (error) {
      showErrorToast(error, 'FEEDBACK');
    } finally {
      hideLoading();
    }
  };

  return {
    category,
    setCategory,
    message,
    setMessage,
    photos,
    remaining,
    canSend,
    sourceSheetVisible,
    closeSourceSheet: () => setSourceSheetVisible(false),
    openSourceSheet,
    pick,
    removePhoto,
    send,
  };
};
