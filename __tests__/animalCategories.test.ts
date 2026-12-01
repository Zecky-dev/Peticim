import { DEFAULT_ANIMAL_CATEGORIES } from '../src/constants/defaultAnimalCategories';

describe('DEFAULT_ANIMAL_CATEGORIES', () => {
  it('mevcut yedi türü korur ve "Diğer" en sonda gelir', () => {
    expect(DEFAULT_ANIMAL_CATEGORIES.map(c => c.name)).toEqual([
      'Köpek',
      'Kedi',
      'Kuş',
      'Balık',
      'Kemirgen',
      'Sürüngen',
      'Diğer',
    ]);
  });

  it('ana sayfa filtresinde yalnızca eski dört tür görünür', () => {
    expect(
      DEFAULT_ANIMAL_CATEGORIES.filter(c => c.showInFilter).map(c => c.name),
    ).toEqual(['Köpek', 'Kedi', 'Kuş', 'Balık']);
  });

  it('her türün cinsleri vardır, tekrar içermez ve hepsi aktiftir', () => {
    for (const category of DEFAULT_ANIMAL_CATEGORIES) {
      expect(category.active).toBe(true);
      expect(category.breeds.length).toBeGreaterThan(0);
      expect(new Set(category.breeds).size).toBe(category.breeds.length);
    }
  });

  it('filtre etiketleri eski metinlerle aynıdır', () => {
    const plural = Object.fromEntries(
      DEFAULT_ANIMAL_CATEGORIES.map(c => [c.name, c.plural]),
    );
    expect(plural.Köpek).toBe('Tüm Köpekler');
    expect(plural.Kedi).toBe('Tüm Kediler');
    expect(plural.Kuş).toBe('Tüm Kuşlar');
    expect(plural.Balık).toBe('Tüm Balıklar');
  });
});
