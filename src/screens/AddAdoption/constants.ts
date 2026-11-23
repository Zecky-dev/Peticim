import type { AdoptionFormValues } from './types';

export const MAX_PHOTOS = 5;

export const STEP_TITLES = [
  'İlan Türü',
  'Fotoğraflar',
  'Başlık ve Açıklama',
  'Tür ve Cins',
  'Cinsiyet, Yaş ve Sağlık',
  'İletişim',
  'Konum',
  'Önizleme',
];
export const TOTAL_STEPS = STEP_TITLES.length;

/** Adım numaraları (1 tabanlı). */
export const STEP = {
  TYPE: 1,
  PHOTOS: 2,
  DETAILS: 3,
  ANIMAL: 4,
  PROFILE: 5,
  CONTACT: 6,
  LOCATION: 7,
  PREVIEW: 8,
} as const;

/** Bir adımdan ileri geçmek için geçerli olması gereken form alanları. */
export const stepFields = (
  step: number,
  isLost: boolean,
): (keyof AdoptionFormValues)[] => {
  switch (step) {
    case STEP.PHOTOS:
      return ['photos'];
    case STEP.DETAILS:
      return ['title', 'description'];
    case STEP.ANIMAL:
      return ['animalType', 'animalBreed'];
    case STEP.PROFILE:
      return isLost ? [] : ['gender', 'age'];
    case STEP.CONTACT:
      return ['phone'];
    case STEP.LOCATION:
      return ['address'];
    default:
      return [];
  }
};

export const initialValues: AdoptionFormValues = {
  listingType: 'adoption',
  title: '',
  description: '',
  photos: [],
  animalType: '',
  animalBreed: '',
  gender: '',
  vaccinated: false,
  sterilized: false,
  whatsappEnabled: true,
  phone: '',
  age: null,
  address: null,
};
