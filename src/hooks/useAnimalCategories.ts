import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_ANIMAL_CATEGORIES } from '@constants/defaultAnimalCategories';
import { getAnimalCategories } from '@services/animalCategoryService';
import type { AnimalCategory } from 'types/animal';

const TEN_MINUTES = 10 * 60 * 1000;

/**
 * Aktif hayvan kategorileri (yönetim panelinden yönetilir). Yüklenirken, hata olursa ya da panelde henüz
 * kategori yoksa gömülü varsayılan liste kullanılır; bu yüzden ekranlar hiçbir zaman boş kalmaz.
 */
export function useAnimalCategories() {
  const query = useQuery({
    queryKey: ['animalCategories'],
    queryFn: getAnimalCategories,
    staleTime: TEN_MINUTES,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });

  return useMemo(() => {
    const source: AnimalCategory[] = query.data?.length
      ? query.data
      : DEFAULT_ANIMAL_CATEGORIES;
    const categories = source.filter(c => c.active);
    return {
      /** İlan verirken seçilebilen tüm aktif türler. */
      categories,
      /** Ana sayfa filtresinde gösterilen türler. */
      filterCategories: categories.filter(c => c.showInFilter),
    };
  }, [query.data]);
}
