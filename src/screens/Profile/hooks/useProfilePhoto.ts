import { useState } from 'react';
import ImageCropPicker, { type Image } from 'react-native-image-crop-picker';
import type { Asset } from 'react-native-image-picker';
import { useAuth } from '@context/AuthContext';
import { useLoading } from '@context/LoadingContext';
import { uploadProfilePhoto } from '@services/profileService';
import colors from '@utils/colors';
import { reportError } from '@utils/errors';

/** Kırpma ekranı: yuvarlak maske, yaklaştırma/kaydırma; çıktı 800x800 kare. */
const CROP_OPTIONS = {
  mediaType: 'photo',
  cropping: true,
  cropperCircleOverlay: true,
  width: 800,
  height: 800,
  compressImageQuality: 0.85,
  forceJpg: true,
  cropperToolbarTitle: 'Fotoğrafı Ayarla',
  cropperChooseText: 'Seç',
  cropperCancelText: 'Vazgeç',
  cropperToolbarColor: colors.primary,
  cropperToolbarWidgetColor: colors.white,
  cropperActiveWidgetColor: colors.primary,
  cropperStatusBarLight: false,
} as const;

/** Kullanıcı seçiciyi/kırpmayı iptal ederse paket bu kodla reddeder; hata değildir. */
const isCancelled = (error: unknown) =>
  (error as { code?: string })?.code === 'E_PICKER_CANCELLED';

/** Kırpılmış görseli, yükleme servisinin beklediği biçime çevirir. */
const toAsset = (image: Image): Asset => ({
  uri: image.path,
  type: image.mime,
  fileName: image.filename ?? `profile_${Date.now()}.jpg`,
  width: image.width,
  height: image.height,
  fileSize: image.size,
});

/** Profil fotoğrafını kameradan/galeriden seçip, kırpıp (yaklaştır/kaydır) yükler. */
export const useProfilePhoto = () => {
  const { userDetails, refreshUserDetails } = useAuth();
  const { showLoading, hideLoading } = useLoading();
  const [sheetVisible, setSheetVisible] = useState(false);
  // Yükleme biter bitmez yeni fotoğraf, kullanıcı belgesi yenilenmeden gösterilir.
  const [uploadedUri, setUploadedUri] = useState<string | null>(null);

  const pick = async (source: 'camera' | 'gallery') => {
    if (!userDetails?.id) return;
    setSheetVisible(false);

    let image: Image;
    try {
      image =
        source === 'camera'
          ? await ImageCropPicker.openCamera(CROP_OPTIONS)
          : await ImageCropPicker.openPicker(CROP_OPTIONS);
    } catch (error) {
      if (!isCancelled(error)) reportError(error, 'pickProfilePhoto');
      return;
    }

    try {
      showLoading();
      const url = await uploadProfilePhoto(toAsset(image));
      if (!url) return;
      setUploadedUri(url);
      refreshUserDetails();
    } finally {
      hideLoading();
      // Kırpılmış geçici dosya artık gereksiz.
      ImageCropPicker.cleanSingle(image.path).catch(() => {});
    }
  };

  return {
    avatarUri: uploadedUri ?? userDetails?.profilePicture?.url ?? null,
    sheetVisible,
    openSheet: () => setSheetVisible(true),
    closeSheet: () => setSheetVisible(false),
    pick,
  };
};
