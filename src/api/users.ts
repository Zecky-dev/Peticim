import type { UserAddress } from 'types/user';
import axiosClient from './client';

/**
 * Kullanıcı yazmaları API üzerinden yapılır (Firestore'a doğrudan yazılmaz).
 * Hata olursa fırlatır; çağıran ekran/servis kullanıcıya bildirir.
 */

/** Profili garanti eder (yoksa oluşturur, varsa giriş zamanını ve token'ı günceller). Tekrar çağrılabilir. */
export const ensureProfileRemote = async (data: {
  name?: string;
  surname?: string;
  privacyPolicyAccepted?: boolean;
  fcmToken?: string | null;
}) => {
  const res = await axiosClient.post<{ success: boolean; created: boolean }>(
    '/users/me',
    data,
  );
  return res.data;
};

export const updateProfileRemote = async (data: {
  name?: string;
  surname?: string;
  phone?: string | null;
  bio?: string | null;
  address?: UserAddress | null;
}) => {
  await axiosClient.patch('/users/me', data);
};

export const setFcmTokenRemote = async (token: string) => {
  await axiosClient.put('/users/me/fcm-token', { token });
};

/** Bu cihazın bildirim token'ını hesaptan ayırır (yalnızca sunucuda kayıtlı token eşleşirse siler). */
export const clearFcmTokenRemote = async (token: string) => {
  await axiosClient.delete('/users/me/fcm-token', { data: { token } });
};

export const addFavoriteRemote = async (listingId: string) => {
  await axiosClient.post(`/users/me/favorites/${listingId}`);
};

export const removeFavoriteRemote = async (listingId: string) => {
  await axiosClient.delete(`/users/me/favorites/${listingId}`);
};

/**
 * Hesabı ve tüm verisini kalıcı olarak siler (ilanlar, görseller, profil, Firebase hesabı).
 * Sunucu, oturumun son 5 dakika içinde doğrulanmış olmasını ister (önce yeniden doğrulama yapılmalı).
 */
export const deleteAccountRemote = async () => {
  await axiosClient.delete('/users/me');
};
