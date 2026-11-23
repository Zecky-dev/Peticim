import { useState } from 'react';
import { Keyboard } from 'react-native';
import type { Asset } from 'react-native-image-picker';
import { useAuth } from '@context/AuthContext';
import { showToast } from '@config/toastConfig';
import { useImagePicker } from '@hooks/useImagePicker';
import { submitListingReport } from '@services/reportService';

const EMPTY_REPORT = { selectedReason: '', reasonText: '' };

/** İlan raporlama penceresi: neden/açıklama, isteğe bağlı görsel ve gönderim. */
export const useReportListing = (listingId: string) => {
  const { user } = useAuth();
  const { pickFromLibrary } = useImagePicker();
  const [visible, setVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [image, setImage] = useState<Asset | null>(null);
  const [report, setReport] = useState(EMPTY_REPORT);

  const open = () => {
    setReport(EMPTY_REPORT);
    setImage(null);
    setVisible(true);
  };

  // Klavye açıkken kapanış, klavyenin inişiyle çakışıp kartı oynatıyordu: önce klavye kapatılır.
  const close = () => {
    Keyboard.dismiss();
    setVisible(false);
  };

  // Kart kapanırken içeriği değiştirmemek için sıfırlama, kapanış bitince yapılır.
  const handleHidden = () => {
    setImage(null);
    setSending(false);
  };

  const pickImage = async () => {
    const picked = await pickFromLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      maxWidth: 1200,
      maxHeight: 1200,
    });
    if (picked?.[0]) setImage(picked[0]);
  };

  const send = async () => {
    if (sending) return;
    if (!report.selectedReason) {
      showToast({
        type: 'error',
        text1: 'Başarısız',
        text2: 'Raporlamak için bir sebep seçmelisiniz.',
        duration: 'medium',
      });
      return;
    }
    if (report.reasonText.trim() === '') {
      showToast({
        type: 'error',
        text1: 'Başarısız',
        text2: 'Lütfen karşılaştığınız sorunu açıklayın.',
      });
      return;
    }

    // Düğmeye basılır basılmaz yükleniyor görünür; bitene kadar tekrar basılamaz.
    setSending(true);
    try {
      await submitListingReport({
        listingId,
        userId: user?.uid,
        ...report,
        attachment: image,
      });
      close();
    } catch {
      setSending(false);
    }
  };

  return {
    visible,
    sending,
    image,
    report,
    setReason: (selectedReason: string) =>
      setReport(prev => ({ ...prev, selectedReason })),
    setReasonText: (reasonText: string) =>
      setReport(prev => ({ ...prev, reasonText })),
    removeImage: () => setImage(null),
    pickImage,
    open,
    close,
    handleHidden,
    send,
  };
};
