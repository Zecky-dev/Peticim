import type { Asset } from 'react-native-image-picker';
import axiosClient from './client';
import { appendImageFiles } from './formData';

export type FeedbackCategory = 'bug' | 'suggestion' | 'other';

export type FeedbackPayload = {
  message: string;
  category: FeedbackCategory;
  platform: 'ios' | 'android';
  osVersion: string;
  appVersion: string;
  buildNumber: string;
  deviceModel: string;
  locale: string;
};

/**
 * Geri bildirimi (mesaj, cihaz bilgisi, en çok 3 fotoğraf) sunucuya gönderir; sunucu yöneticiye e-posta atar.
 * Gönderim zamanı ve kullanıcı bilgisi sunucuda eklenir. Hata olursa fırlatır.
 */
export const sendFeedbackRemote = async (
  payload: FeedbackPayload,
  images: Asset[],
) => {
  const form = new FormData();
  (Object.keys(payload) as (keyof FeedbackPayload)[]).forEach(key =>
    form.append(key, payload[key]),
  );
  appendImageFiles(form, images);
  await axiosClient.post('/feedback', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
