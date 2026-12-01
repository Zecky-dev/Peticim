import { useState } from 'react';
import { showToast } from '@config/toastConfig';
import { reportError } from '@utils/errors';
import {
  launchImageLibrary,
  launchCamera,
  Asset,
  ImageLibraryOptions,
  CameraOptions,
} from 'react-native-image-picker';

export const useImagePicker = () => {
  const [images, setImages] = useState<Asset[]>([]);

  const pickFromLibrary = async (options?: ImageLibraryOptions) => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 8,
        ...options,
      });

      if (result.didCancel) return;
      if (result.assets) {
        setImages(result.assets);
        return result.assets;
      }
    } catch (error) {
      reportError(error, 'pickFromLibrary');
    }
  };

  const pickFromCamera = async (options?: CameraOptions) => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        cameraType: 'back',
        ...options,
      });

      if (result.didCancel) return;
      if (result.errorCode) {
        // Sessizce başarısız olmasın: izin yok / kamera yok durumları kullanıcıya bildirilir.
        showToast({
          type: 'error',
          text1: 'Kamera açılamadı',
          text2:
            result.errorCode === 'permission'
              ? 'Kamera izni verilmedi. Ayarlardan Peticim için kamera iznini açın.'
              : result.errorCode === 'camera_unavailable'
              ? 'Bu cihazda kamera kullanılamıyor.'
              : __DEV__
              ? `[dev] ${result.errorCode}: ${result.errorMessage ?? 'ayrıntı yok'}`
              : 'Lütfen tekrar deneyin.',
          duration: 'long',
        });
        console.warn('launchCamera hatası', result.errorCode, result.errorMessage);
        reportError(new Error(result.errorMessage ?? result.errorCode), 'pickFromCamera');
        return;
      }
      if (result.assets) {
        setImages(result.assets);
        return result.assets;
      }
    } catch (error) {
      reportError(error, 'pickFromCamera');
    }
  };

  return {
    images,
    pickFromLibrary,
    pickFromCamera,
    setImages,
  };
};
