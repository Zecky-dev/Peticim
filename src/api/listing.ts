import type { Asset } from 'react-native-image-picker';
import type { CreateListingPayload } from 'types/listing';

export type { CreateListingPayload };
import axiosClient from './client';
import { appendImageFiles } from './formData';

/**
 * İlan yazmaları API üzerinden yapılır (Firestore'a doğrudan yazılmaz).
 * Hata olursa fırlatır.
 */

/** İlanı ve görsellerini tek istekte oluşturur (durum, görüntülenme ve konum kodu sunucuda belirlenir). */
export const createListingRemote = async (
  data: CreateListingPayload,
  images: Asset[],
) => {
  const formData = new FormData();
  formData.append('data', JSON.stringify(data));
  appendImageFiles(formData, images);
  const res = await axiosClient.post<{ success: boolean; id: string }>(
    '/listings',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return res.data;
};

/** İlanı sunucuda tamamen siler (görseller, görüntüleyen kayıtları, raporlar, ilan). Yalnızca sahibi. */
export const deleteListingRemote = async (listingId: string) => {
  await axiosClient.delete(`/listings/${listingId}`);
};

/** Sahibi onaylı ilanını "tamamlandı" yapar ya da geri alır. */
export const setListingResolvedRemote = async (
  listingId: string,
  resolved: boolean,
) => {
  await axiosClient.patch(`/listings/${listingId}/resolved`, { resolved });
};

/** Görüntülenmeyi sayar (sunucu 24 saatte bir kez sayar). */
export const registerViewRemote = async (listingId: string) => {
  const res = await axiosClient.post<{ counted?: boolean }>(
    `/listings/${listingId}/view`,
  );
  return Boolean(res.data?.counted);
};

export type ListingReport = {
  selectedReason: string;
  reasonText: string;
  imageUrl?: string;
};

export const reportListingRemote = async (
  listingId: string,
  report: ListingReport,
) => {
  await axiosClient.post(`/listings/${listingId}/reports`, report);
};
