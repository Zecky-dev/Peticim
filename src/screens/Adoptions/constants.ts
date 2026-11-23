/** Hızlı tür seçimi ve filtre sayfasında gösterilen hayvan türleri (sıra önemli). */
export const FILTER_ANIMALS = [
  { value: 'Köpek', plural: 'Tüm Köpekler' },
  { value: 'Kedi', plural: 'Tüm Kediler' },
  { value: 'Kuş', plural: 'Tüm Kuşlar' },
  { value: 'Balık', plural: 'Tüm Balıklar' },
] as const;

/** Tür süzmesi istemcide yapıldığı için liste bundan azsa sonraki sayfalar getirilir. */
export const MIN_VISIBLE_LISTINGS = 6;

/** Yükleme sırasında listede gösterilen iskelet satırları. */
export const SKELETON_DATA = [
  { id: 's1', skeleton: true as const },
  { id: 's2', skeleton: true as const },
  { id: 's3', skeleton: true as const },
];
