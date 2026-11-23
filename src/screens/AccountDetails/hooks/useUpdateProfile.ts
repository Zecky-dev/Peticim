import { useAuth } from '@context/AuthContext';
import { useLoading } from '@context/LoadingContext';
import { updateProfile } from '@services/profileService';
import type { AccountFormValues } from '../types';

/** Hesap formunu gönderir: yükleniyor göstergesi, servis çağrısı ve kullanıcı belgesini yenileme. */
export const useUpdateProfile = () => {
  const { user, refreshUserDetails } = useAuth();
  const { showLoading, hideLoading } = useLoading();

  return async (values: AccountFormValues) => {
    if (!user?.uid) return;
    try {
      showLoading();
      if (await updateProfile(values)) refreshUserDetails();
    } finally {
      hideLoading();
    }
  };
};
