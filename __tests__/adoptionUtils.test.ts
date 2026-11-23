import type { AdoptionFormValues } from '../src/screens/AddAdoption/types';
import {
  buildListingPayload,
  hasHealthOptions,
  isLostListing,
} from '../src/screens/AddAdoption/utils';
import {
  getAnimalTypes,
  getSingleAnimalType,
  matchesSearch,
  replaceLocationFilter,
  selectSingleAnimalType,
  toggleAnimalType,
} from '../src/screens/Adoptions/utils';
import type { Filter } from '../src/types/common';
import type { ListingItem } from '../src/types/listing';

const values = (over: Partial<AdoptionFormValues> = {}): AdoptionFormValues => ({
  listingType: 'adoption',
  title: 'Uysal tekir kedi',
  description: 'Sevimli ve uysal bir kedi, yuva arıyor.',
  photos: [{ uri: 'file://a.jpg' }],
  animalType: 'Kedi',
  animalBreed: 'Tekir',
  gender: 'female',
  vaccinated: true,
  sterilized: false,
  whatsappEnabled: true,
  phone: '5321234567',
  age: 2,
  address: {
    formattedAddress: 'Kadıköy, İstanbul, Türkiye',
    latitude: 40.99,
    longitude: 29.03,
    city: 'İstanbul',
    district: 'Kadıköy',
  },
  ...over,
});

describe('ilan formu yardımcıları', () => {
  test('adres yoksa gövde kurulmaz', () => {
    expect(buildListingPayload(values({ address: null }))).toBeNull();
  });

  test('sahiplendirme gövdesi yaş ve sağlık bilgisini taşır, sunucu alanlarını göndermez', () => {
    const payload = buildListingPayload(values());
    expect(payload).toMatchObject({ age: 2, vaccinated: true, sterilized: false });
    expect(payload).not.toHaveProperty('status');
    expect(payload).not.toHaveProperty('geohash');
    expect(payload?.address).not.toHaveProperty('geohash');
  });

  test('kayıp ilanında yaş ve sağlık bilgisi null gider', () => {
    const payload = buildListingPayload(values({ listingType: 'lost' }));
    expect(payload).toMatchObject({ age: null, vaccinated: null, sterilized: null });
  });

  test('sağlık soruları yalnızca köpek ve kedi için, kayıp ilanında hiç', () => {
    expect(hasHealthOptions(values())).toBe(true);
    expect(hasHealthOptions(values({ animalType: 'Kuş' }))).toBe(false);
    expect(hasHealthOptions(values({ listingType: 'lost' }))).toBe(false);
    expect(isLostListing(values({ listingType: 'lost' }))).toBe(true);
  });
});

describe('ana sayfa filtre yardımcıları', () => {
  const dog: Filter = { field: 'animalType', operator: 'in', value: ['Köpek'] };

  test('tür seçimi eklenir ve çıkarılır', () => {
    const added = toggleAnimalType([], 'Kedi');
    expect(getAnimalTypes(added)).toEqual(['Kedi']);
    expect(getAnimalTypes(toggleAnimalType(added, 'Köpek'))).toEqual(['Kedi', 'Köpek']);
    expect(toggleAnimalType(added, 'Kedi')).toEqual([]);
  });

  test('hızlı seçim tek tür seçer, null süzgeci kaldırır, konum süzgeçlerini korur', () => {
    const city: Filter = { field: 'address.city', operator: '==', value: 'Ankara' };
    const selected = selectSingleAnimalType([city, dog], 'Kuş');
    expect(selected).toContainEqual(city);
    expect(getSingleAnimalType(selected)).toBe('Kuş');
    expect(selectSingleAnimalType(selected, null)).toEqual([city]);
  });

  test('il değişince ilçe süzgeci düşer', () => {
    const filters: Filter[] = [
      { field: 'address.city', operator: '==', value: 'Ankara' },
      { field: 'address.district', operator: '==', value: 'Çankaya' },
    ];
    const next = replaceLocationFilter(
      filters,
      ['address.city', 'address.district'],
      { field: 'address.city', value: 'İzmir' },
    );
    expect(next).toEqual([{ field: 'address.city', operator: '==', value: 'İzmir' }]);
  });

  test('arama Türkçe büyük/küçük harf duyarsızdır', () => {
    const listing = {
      title: 'ILGAZ',
      animalType: 'Köpek',
      animalBreed: 'Golden',
      address: { city: 'İstanbul', district: 'Kadıköy' },
    } as ListingItem;
    expect(matchesSearch(listing, 'ılgaz')).toBe(true);
    expect(matchesSearch(listing, 'istanbul')).toBe(true);
    expect(matchesSearch(listing, 'kedi')).toBe(false);
  });
});
