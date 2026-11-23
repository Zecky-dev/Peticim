import type { CreateListingPayload } from 'types/listing';

import type { AdoptionFormValues } from './types';

/** Kayıp ilanında yaş ve sağlık bilgisi sorulmaz. */
export const isLostListing = (values: Pick<AdoptionFormValues, 'listingType'>) =>
  values.listingType === 'lost';

/** Köpek ve kedi dışında aşı/kısırlık sorulmaz. */
export const hasHealthOptions = (
  values: Pick<AdoptionFormValues, 'listingType' | 'animalType'>,
) =>
  !isLostListing(values) &&
  (values.animalType === 'Köpek' || values.animalType === 'Kedi');

/**
 * Form değerlerinden API gövdesini kurar. Durum, görüntülenme, konum kodu ve sahip sunucuda
 * belirlenir; istemci göndermez. Adres tamamlanmamışsa null döner.
 */
export const buildListingPayload = (
  values: AdoptionFormValues,
): CreateListingPayload | null => {
  const { address } = values;
  if (!address) return null;
  const lost = isLostListing(values);
  return {
    listingType: values.listingType,
    title: values.title,
    description: values.description,
    animalType: values.animalType,
    animalBreed: values.animalBreed,
    gender: values.gender,
    age: lost || values.age == null ? null : Number(values.age),
    vaccinated: lost ? null : values.vaccinated,
    sterilized: lost ? null : values.sterilized,
    whatsappEnabled: values.whatsappEnabled,
    phone: values.phone,
    address: {
      city: address.city,
      district: address.district,
      formattedAddress: address.formattedAddress,
      latitude: Number(address.latitude),
      longitude: Number(address.longitude),
    },
  };
};
