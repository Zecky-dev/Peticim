import type { FormikProps } from 'formik';
import type { Asset } from 'react-native-image-picker';
import type { ListingGender, ListingType } from 'types/listing';
import type { UserAddress } from 'types/user';

/** Formda tutulan adres: seçilen il/ilçe ya da cihaz konumu. */
export type SelectedAddress = UserAddress;

export interface AdoptionFormValues {
  listingType: ListingType;
  title: string;
  description: string;
  photos: Asset[];
  animalType: string;
  animalBreed: string;
  gender: ListingGender | '';
  vaccinated: boolean | null;
  sterilized: boolean | null;
  whatsappEnabled: boolean;
  phone: string;
  /** Yarım yaş adımlarıyla artar; girilmediyse null. */
  age: number | null;
  address: SelectedAddress | null;
}

export type AdoptionForm = FormikProps<AdoptionFormValues>;

/** Her adım bileşeninin aldığı ortak özellikler. */
export type StepProps = {
  form: AdoptionForm;
  /** Alan için gösterilecek doğrulama hatası (dokunulmadıysa boş). */
  error: (field: keyof AdoptionFormValues) => string;
};
