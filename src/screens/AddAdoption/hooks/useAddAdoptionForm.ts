import { useFormik } from 'formik';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '@context/AuthContext';
import { useLoading } from '@context/LoadingContext';
import { showToast } from '@config/toastConfig';
import { createListing } from '@services/listingService';
import { maybeRequestReview } from '@utils/appReview';
import type { TabParamList } from 'types/navigation';
import { initialValues } from '../constants';
import type { AdoptionForm, AdoptionFormValues } from '../types';
import { buildListingPayload } from '../utils';
import { adoptionValidationSchema } from '../validation';

/** İlan formunun durumu, doğrulaması ve gönderimi. */
export const useAddAdoptionForm = (): AdoptionForm => {
  const navigation =
    useNavigation<BottomTabNavigationProp<TabParamList, 'AddAdoption'>>();
  const { user } = useAuth();
  const { showLoading, hideLoading } = useLoading();

  const submit = async (values: AdoptionFormValues) => {
    const payload = buildListingPayload(values);
    if (!user?.uid || !payload || values.photos.length === 0) return;
    try {
      showLoading();
      const created = await createListing(payload, values.photos);
      if (!created) return;
      showToast({
        type: 'success',
        text1: 'İlanınız oluşturuldu',
        text2:
          'İlanınız onay sürecindedir, onaylandıktan sonra yayına alınacaktır.',
        duration: 'long',
      });
      navigation.navigate('ProfileStack');
      // Başarılı ilan sonrası, ekran oturduktan biraz sonra değerlendirme isteği (uygunsa).
      setTimeout(() => maybeRequestReview('listing_created'), 1800);
    } finally {
      hideLoading();
    }
  };

  return useFormik<AdoptionFormValues>({
    initialValues,
    onSubmit: submit,
    validationSchema: adoptionValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
  });
};
