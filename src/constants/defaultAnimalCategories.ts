import type { AnimalCategory } from 'types/animal';
import animalData from './animalData.json';

/** Ana sayfa filtresinde gösterilen türler (yönetim paneli ayarı gelene kadar ve çevrimdışıyken). */
const FILTER_TYPES = ['Köpek', 'Kedi', 'Kuş', 'Balık'];
/** Varsayılan sıra: filtredeki türler önce, "Diğer" en sonda. */
const ORDER = ['Köpek', 'Kedi', 'Kuş', 'Balık', 'Kemirgen', 'Sürüngen', 'Diğer'];

const PLURALS: Record<string, string> = {
  Köpek: 'Tüm Köpekler',
  Kedi: 'Tüm Kediler',
  Kuş: 'Tüm Kuşlar',
  Balık: 'Tüm Balıklar',
};

/**
 * Gömülü yedek kategori listesi: Firestore'dan (yönetim paneli) kategoriler alınamazsa ya da henüz yoksa kullanılır.
 * Panelin "Mevcut kategorileri yükle" aktarımıyla aynı veridir.
 */
export const DEFAULT_ANIMAL_CATEGORIES: AnimalCategory[] = ORDER.map((name, index) => ({
  id: name,
  name,
  plural: PLURALS[name] ?? `Tüm ${name}`,
  order: index,
  active: true,
  showInFilter: FILTER_TYPES.includes(name),
  breeds: animalData.find(a => a.type === name)?.breeds ?? [],
  imageUrl: '',
}));
