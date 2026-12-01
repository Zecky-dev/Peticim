import type { Asset } from 'react-native-image-picker';
import {
  sendFeedbackRemote,
  type FeedbackCategory,
  type FeedbackPayload,
} from '@api/feedback';

export type { FeedbackCategory, FeedbackPayload };

/** Geri bildirimi (mesaj, cihaz bilgisi, en çok 3 fotoğraf) yöneticiye ileten sunucu ucuna gönderir. Hata olursa fırlatır. */
export const sendFeedback = (payload: FeedbackPayload, photos: Asset[]) =>
  sendFeedbackRemote(payload, photos);
