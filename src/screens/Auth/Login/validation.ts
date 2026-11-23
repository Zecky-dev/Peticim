import * as yup from 'yup';

export const loginValidationSchema = yup.object().shape({
  email: yup
    .string()
    .email('Geçerli bir e-posta giriniz.')
    .required('E-posta zorunludur.'),
  password: yup
    .string()
    .min(6, 'Şifre en az 6 karakter olmalı.')
    .required('Şifre zorunludur.'),
});
