import type { Asset } from 'react-native-image-picker';
import axiosClient from './client';
import { appendImageFiles } from './formData';

export type UploadedImage = {
  url: string;
  publicId: string;
  uploadedAt?: string;
};

type UploadResponse = {
  success: boolean;
  uploadedImages: UploadedImage[];
};

/**
 * Görselleri API'ye yükler. Kimlik, token'dan sunucuda çıkarılır (gövdede userId gönderilmez).
 * Hata olursa fırlatır: çağıran, yükleme başarısızken akışı sürdürmemelidir.
 */
export const uploadImages = async (
  images: Asset[],
  folder: string,
  listingId?: string | null,
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('folder', folder);
  if (listingId) formData.append('listingId', listingId);
  appendImageFiles(formData, images);

  const res = await axiosClient.post<UploadResponse>('/image/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!res.data?.success) throw new Error('Görsel yüklenemedi.');
  return res.data;
};
