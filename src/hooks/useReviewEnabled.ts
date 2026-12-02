import { useEffect, useState } from 'react';
import { fetchReviewConfig, readReviewConfig } from '@services/reviewConfigService';

/** Değerlendirme özelliği Remote Config'ten (review_enabled) açık mı? */
export const useReviewEnabled = (): boolean => {
  const [enabled, setEnabled] = useState(() => readReviewConfig().enabled);
  useEffect(() => {
    let alive = true;
    fetchReviewConfig().then(c => alive && setEnabled(c.enabled));
    return () => {
      alive = false;
    };
  }, []);
  return enabled;
};
