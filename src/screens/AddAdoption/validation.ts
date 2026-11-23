import * as yup from 'yup';
import { isValidPhoneFormat } from '@utils/basicValidations';

export const adoptionValidationSchema = yup.object().shape({
  photos: yup
    .array()
    .min(1, 'En az bir fotoğraf eklemelisiniz.')
    .required('Fotoğraf zorunludur.'),

  title: yup
    .string()
    .min(8, 'Başlık en az 8 karakter olmalı.')
    .max(48, 'Başlık en fazla 48 karakter olabilir.')
    .required('Başlık zorunludur.'),

  description: yup
    .string()
    .min(16, 'Açıklama en az 16 karakter olmalı.')
    .required('Açıklama zorunludur.'),

  phone: yup
    .string()
    .required('Telefon numarası zorunludur.')
    .test(
      'is-valid-phone',
      'Geçerli bir telefon numarası giriniz.',
      value => !!value && isValidPhoneFormat(value),
    ),

  animalType: yup.string().required('Tür seçilmelidir.'),
  animalBreed: yup.string().required('Cins seçilmelidir.'),
  listingType: yup.string().oneOf(['adoption', 'lost']),

  // Kayıp ilanında cinsiyet isteğe bağlıdır; sahiplendirmede zorunludur.
  gender: yup.string().when('listingType', {
    is: 'lost',
    then: s => s.oneOf(['male', 'female', ''], 'Cinsiyet seçilmelidir.'),
    otherwise: s =>
      s
        .oneOf(['male', 'female'], 'Cinsiyet seçilmelidir.')
        .required('Cinsiyet seçilmelidir.'),
  }),

  age: yup
    .number()
    .typeError('Yaş sadece sayı olmalıdır.')
    .moreThan(0, 'Yaş 0’dan büyük olmalıdır.')
    .max(20, "Yaş 20'den büyük olamaz.")
    .test(
      'is-half-or-int',
      'Yaş sadece tam sayı veya yarım değerlikler olabilir.',
      value => {
        if (value == null) return true;
        const decimal = value % 1;
        return decimal === 0 || decimal === 0.5;
      },
    )
    .nullable(),

  address: yup
    .object()
    .shape({
      latitude: yup.number().required('Konum bilgisi eksik'),
      longitude: yup.number().required('Konum bilgisi eksik'),
      formattedAddress: yup
        .string()
        .required('Adres zorunludur.')
        .min(10, 'Adres en az 10 karakter olmalıdır.'),
    })
    .required('Adres seçilmelidir.'),

  vaccinated: yup.boolean().nullable(),
  sterilized: yup.boolean().nullable(),
});
