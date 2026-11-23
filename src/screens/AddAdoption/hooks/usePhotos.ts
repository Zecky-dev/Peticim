import { useState } from 'react';
import type { Asset } from 'react-native-image-picker';
import { useImagePicker } from '@hooks/useImagePicker';
import { useLoading } from '@context/LoadingContext';
import { showToast } from '@config/toastConfig';
import { MAX_PHOTOS } from '../constants';
import type { AdoptionForm } from '../types';

type PhotoSource = 'camera' | 'gallery';

const PICK_OPTIONS = { mediaType: 'photo', maxHeight: 800, maxWidth: 800 } as const;

/** Fotoğraf seçimi (kamera/galeri), sıralama, kapak seçimi ve silme. */
export const usePhotos = (form: AdoptionForm) => {
  const { pickFromLibrary, pickFromCamera } = useImagePicker();
  const { showLoading, hideLoading } = useLoading();
  const [sourceSheetVisible, setSourceSheetVisible] = useState(false);
  // Fotoğraf sürüklenirken üstteki kaydırma kilitlenir.
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const { photos } = form.values;
  const setPhotos = (next: Asset[]) => form.setFieldValue('photos', next);
  const remaining = MAX_PHOTOS - photos.length;

  const openSourceSheet = () => {
    if (remaining > 0) setSourceSheetVisible(true);
  };

  const pick = async (source: PhotoSource) => {
    if (remaining <= 0) return;
    // Alt sayfa kapanma animasyonu bitmeden sistem seçicisi açılırsa iOS'ta açılmayabilir.
    setSourceSheetVisible(false);
    await new Promise<void>(resolve => setTimeout(resolve, 350));
    try {
      showLoading();
      const picked =
        source === 'camera'
          ? await pickFromCamera({ ...PICK_OPTIONS, saveToPhotos: false })
          : await pickFromLibrary({ ...PICK_OPTIONS, selectionLimit: remaining });
      if (picked?.length) setPhotos([...photos, ...picked].slice(0, MAX_PHOTOS));
    } catch (error) {
      showToast({
        type: 'error',
        text1: 'Hata',
        text2: error instanceof Error ? error.message : undefined,
      });
    } finally {
      hideLoading();
    }
  };

  const remove = (index: number) =>
    setPhotos(photos.filter((_, i) => i !== index));

  const reorder = (from: number, to: number) => {
    const next = [...photos];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPhotos(next);
  };

  // Dokunulan fotoğraf kapak (ilk sıra) olur.
  const makeCover = (index: number) => {
    if (index > 0) reorder(index, 0);
  };

  return {
    sourceSheetVisible,
    closeSourceSheet: () => setSourceSheetVisible(false),
    openSourceSheet,
    scrollEnabled,
    setScrollEnabled,
    pick,
    remove,
    reorder,
    makeCover,
  };
};
