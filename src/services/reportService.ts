import type { Asset } from 'react-native-image-picker';
import { uploadImages } from '@api/image';
import { showToast } from '@config/toastConfig';
import { reportListing } from './listingService';

type ReportInput = {
  listingId: string;
  userId?: string;
  selectedReason: string;
  reasonText: string;
  /** İsteğe bağlı kanıt görseli. */
  attachment?: Asset | null;
};

/** Kanıt görselini yükler; başarısız olursa rapor görselsiz gönderilir. */
const uploadAttachment = async (
  attachment: Asset,
  listingId: string,
): Promise<string | undefined> => {
  try {
    const result = await uploadImages([attachment], 'report_images', listingId);
    const url = result.uploadedImages?.[0]?.url;
    if (!url) throw new Error('upload failed');
    return url;
  } catch {
    showToast({
      type: 'warning',
      text1: 'Görsel yüklenemedi',
      text2: 'Raporunuz görsel olmadan gönderilecek.',
    });
    return undefined;
  }
};

/** İlanı raporlar (görsel yükleme dahil); sonucu toast ile bildirir. */
export const submitListingReport = async ({
  listingId,
  userId,
  selectedReason,
  reasonText,
  attachment,
}: ReportInput) => {
  const imageUrl = attachment
    ? await uploadAttachment(attachment, listingId)
    : undefined;
  await reportListing({ selectedReason, reasonText, imageUrl }, listingId, userId);
};
