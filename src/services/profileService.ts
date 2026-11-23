import type { Asset } from 'react-native-image-picker';
import { updateProfileRemote } from '@api/users';
import { uploadImages } from '@api/image';
import { showToast } from '@config/toastConfig';
import { showErrorToast } from '@utils/errors';
import type { UserAddress } from 'types/user';

export type ProfileUpdate = {
  name: string;
  surname: string;
  phone: string;
  bio: string;
  /** `formattedAddress` boşsa adres kaldırılır. */
  address: UserAddress;
};

/** Profil bilgilerini API üzerinden günceller; sonucu toast ile bildirir. Başarılıysa true. */
export const updateProfile = async (values: ProfileUpdate): Promise<boolean> => {
  try {
    await updateProfileRemote({
      name: values.name,
      surname: values.surname,
      phone: values.phone || null,
      bio: values.bio || null,
      address: values.address.formattedAddress ? values.address : null,
    });
    showToast({
      type: 'success',
      text1: 'Başarılı',
      text2: 'Hesap detaylarınız güncellendi.',
    });
    return true;
  } catch (error) {
    showErrorToast(error, 'PROFILE_UPDATE');
    return false;
  }
};

/** Profil fotoğrafını yükler; yeni fotoğrafın adresini döner (hata olursa null). */
export const uploadProfilePhoto = async (
  photo: Asset,
): Promise<string | null> => {
  try {
    const result = await uploadImages([photo], 'profile_images');
    showToast({
      type: 'success',
      text1: 'Başarılı',
      text2: 'Profil fotoğrafınız güncellendi.',
    });
    return result.uploadedImages[0].url;
  } catch (error) {
    showErrorToast(error, 'PROFILE_PHOTO');
    return null;
  }
};
