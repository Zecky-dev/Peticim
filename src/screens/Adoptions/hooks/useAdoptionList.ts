import { useEffect, useMemo } from 'react';
import { useListings } from '@hooks/useListings';
import type { Filter } from 'types/common';
import type { ListingType } from 'types/listing';
import { MIN_VISIBLE_LISTINGS } from '../constants';
import { matchesSearch } from '../utils';

/**
 * Ana sayfa ilan listesi: sunucu süzgeçleri sorguya girer; ilan türü ve arama istemcide uygulanır
 * (eski ilanlarda tür alanı olmayabilir, bu yüzden 'adoption' kabul edilir).
 */
export const useAdoptionList = (
  filters: Filter[],
  listingType: ListingType | null,
  searchText: string,
) => {
  const query = useListings({ filters });
  const { isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  const typed = useMemo(
    () =>
      listingType === null
        ? query.listings
        : query.listings.filter(
            listing => (listing.listingType ?? 'adoption') === listingType,
          ),
    [query.listings, listingType],
  );

  // Tür süzmesi istemcide yapıldığı için liste azsa, sonraki sayfalar ekran dolana dek getirilir.
  useEffect(() => {
    if (!isLoading && hasNextPage && !isFetchingNextPage && typed.length < MIN_VISIBLE_LISTINGS) {
      fetchNextPage();
    }
  }, [isLoading, hasNextPage, isFetchingNextPage, typed.length, fetchNextPage]);

  const visible = useMemo(
    () => (searchText.trim() ? typed.filter(l => matchesSearch(l, searchText)) : typed),
    [typed, searchText],
  );

  return { ...query, listings: visible };
};
