import type { Filter } from 'types/common';
import type { ListingItem } from 'types/listing';

export const ANIMAL_FIELD = 'animalType';
export const CITY_FIELD = 'address.city';
export const DISTRICT_FIELD = 'address.district';

/** Seçili hayvan türleri (`in` süzgecinin değerleri). */
export const getAnimalTypes = (filters: Filter[]): string[] => {
  const value = filters.find(f => f.field === ANIMAL_FIELD)?.value;
  return Array.isArray(value) ? value : [];
};

const withAnimalTypes = (filters: Filter[], types: string[]): Filter[] => {
  const rest = filters.filter(f => f.field !== ANIMAL_FIELD);
  return types.length
    ? [...rest, { field: ANIMAL_FIELD, operator: 'in', value: types }]
    : rest;
};

/** Türü seçiliyse çıkarır, değilse ekler (çoklu seçim). */
export const toggleAnimalType = (filters: Filter[], type: string): Filter[] => {
  const current = getAnimalTypes(filters);
  return withAnimalTypes(
    filters,
    current.includes(type) ? current.filter(t => t !== type) : [...current, type],
  );
};

/** Yalnızca tek bir türü seçer; `null` tür süzgecini kaldırır. */
export const selectSingleAnimalType = (
  filters: Filter[],
  type: string | null,
): Filter[] => withAnimalTypes(filters, type ? [type] : []);

/** Hızlı seçimdeki tek tür; birden fazla ya da hiç seçili değilse null. */
export const getSingleAnimalType = (filters: Filter[]): string | null => {
  const types = getAnimalTypes(filters);
  return types.length === 1 ? types[0] : null;
};

/** Verilen alanların süzgeçlerini çıkarıp yenisini ekler. */
export const replaceLocationFilter = (
  filters: Filter[],
  fields: string[],
  next: { field: string; value: string },
): Filter[] => [
  ...filters.filter(f => !fields.includes(f.field)),
  { field: next.field, operator: '==', value: next.value },
];

const normalize = (text: string) => text.toLocaleLowerCase('tr').trim();

/** Başlık, tür, cins, il ve ilçede arar (Türkçe büyük/küçük harf duyarsız). */
export const matchesSearch = (listing: ListingItem, text: string): boolean =>
  normalize(
    `${listing.title} ${listing.animalType} ${listing.animalBreed} ${listing.address.city} ${listing.address.district}`,
  ).includes(normalize(text));
