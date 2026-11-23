import * as yup from 'yup';
import { isValidPhoneFormat } from '@utils/basicValidations';

export const accountDetailsValidationSchema = yup.object().shape({
  name: yup
    .string()
    .min(2, 'İsim minimum 2 harf olmalıdır.')
    .max(16, 'İsim maksimum 16 harf olmalıdır.')
    .required('İsim zorunludur'),
  surname: yup
    .string()
    .min(2, 'Soyisim minimum 2 harf olmalıdır.')
    .max(16, 'Soyisim maksimum 16 harf olmalıdır.')
    .required('Soyisim zorunludur'),
  phone: yup
    .string()
    .test('is-valid-phone', 'Geçerli bir telefon numarası girin', value => {
      if (!value) return true;
      return isValidPhoneFormat(value);
    }),
  bio: yup.string().max(120, 'Maksimum 120 karakter olabilir'),
});
