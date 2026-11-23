import { useState } from 'react';
import { useAuth } from '@context/AuthContext';
import { useLoading } from '@context/LoadingContext';
import { useImagePicker } from '@hooks/useImagePicker';
import { uploadProfilePhoto } from '@services/profileService';

const PICK_OPTIONS = { maxWidth: 400, maxHeight: 400, mediaType: 'photo' } as const;

/** Profil fotoğrafını kameradan/galeriden seçip yükler. */
export const useProfilePhoto = () => {
  const { userDetails, refreshUserDetails } = useAuth();
  const { pickFromCamera, pickFromLibrary } = useImagePicker();
  const { showLoading, hideLoading } = useLoading();
  const [sheetVisible, setSheetVisible] = useState(false);
  // Yükleme biter bitmez yeni fotoğraf, kullanıcı belgesi yenilenmeden gösterilir.
  const [uploadedUri, setUploadedUri] = useState<string | null>(null);

  const pick = async (source: 'camera' | 'gallery') => {
    if (!userDetails?.id) return;
    setSheetVisible(false);
    const assets =
      source === 'camera'
        ? await pickFromCamera(PICK_OPTIONS)
        : await pickFromLibrary(PICK_OPTIONS);
    if (!assets?.length) return;
    try {
      showLoading();
      const url = await uploadProfilePhoto(assets[0]);
      if (!url) return;
      setUploadedUri(url);
      refreshUserDetails();
    } finally {
      hideLoading();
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
