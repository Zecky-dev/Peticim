import { useMemo } from 'react';
import {
  InfiniteData,
  QueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import {
  getListings,
  getListingsByIds,
  type ListingsPage,
} from '@services/listingService';
import { ListingItem } from 'types/listing';
import { Filter } from 'types/common';

export const listingsKey = (filters: Filter[], onlyApproved: boolean) =>
  ['listings', { filters, onlyApproved }] as const;

const dedupe = (items: ListingItem[]) => {
  const seen = new Set<string>();
  return items.filter(l => (seen.has(l.id) ? false : (seen.add(l.id), true)));
};

/**
 * Sayfalı (25'erli) ilan listesi. Süzgeç değişince anahtar değişir ve yeni liste kendiliğinden yüklenir;
 * aynı süzgeç tekrar açılırsa taze ise önbellekten gelir (Firestore'a okuma yapılmaz).
 */
export function useListings({
  filters = [],
  onlyApproved = true,
  enabled = true,
}: { filters?: Filter[]; onlyApproved?: boolean; enabled?: boolean } = {}) {
  const query = useInfiniteQuery<
    ListingsPage,
    Error,
    InfiniteData<ListingsPage>,
    ReturnType<typeof listingsKey>,
    ListingsPage['lastDoc']
  >({
    queryKey: listingsKey(filters, onlyApproved),
    queryFn: ({ pageParam }) => getListings(filters, onlyApproved, pageParam),
    initialPageParam: null,
    getNextPageParam: last => last.lastDoc ?? undefined,
    enabled,
  });

  const listings = useMemo(
    () => dedupe((query.data?.pages ?? []).flatMap(p => p.listings)),
    [query.data],
  );

  return {
    listings,
    /** İlk sayfa henüz gelmedi (iskelet göster). */
    isLoading: query.isPending,
    /** İlk sayfa yüklenemedi (boş listeden ayırt edilir; "tekrar dene" gösterilir). */
    isError: query.isError && !query.data,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    },
    refetch: query.refetch,
  };
}

const FAVORITES_PAGE = 10;

/** Favoriler: kimlik listesi 10'arlı dilimlerle okunur (en son favoriye eklenen üstte). */
export function useFavoriteListings(ids: string[] | undefined) {
  const newestFirst = useMemo(() => [...(ids ?? [])].reverse(), [ids]);
  const query = useInfiniteQuery({
    queryKey: ['favorites', newestFirst],
    queryFn: ({ pageParam }) =>
      getListingsByIds(newestFirst.slice(pageParam, pageParam + FAVORITES_PAGE)),
    initialPageParam: 0,
    getNextPageParam: (_last, _all, lastOffset) =>
      lastOffset + FAVORITES_PAGE < newestFirst.length
        ? lastOffset + FAVORITES_PAGE
        : undefined,
    enabled: newestFirst.length > 0,
  });

  const listings = useMemo(
    () => dedupe((query.data?.pages ?? []).flat()),
    [query.data],
  );

  return {
    listings: newestFirst.length ? listings : [],
    isLoading: newestFirst.length > 0 && query.isPending,
    fetchNextPage: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    },
    refetch: query.refetch,
  };
}

/** İşlemden sonra (ilan ekleme/silme) tüm ilan listelerini bayat işaretler. */
export const invalidateListings = (qc: QueryClient) =>
  qc.invalidateQueries({ queryKey: ['listings'] });

/** Görüntülenme sayısını önbellekteki listelerde anında 1 artırır (yeniden okuma yapmadan). */
export const incrementViewsInCache = (qc: QueryClient, id: string) =>
  qc.setQueriesData<InfiniteData<ListingsPage>>(
    { queryKey: ['listings'] },
    data =>
      data && {
        ...data,
        pages: data.pages.map(p => ({
          ...p,
          listings: p.listings.map(l =>
            l.id === id ? { ...l, views: (l.views ?? 0) + 1 } : l,
          ),
        })),
      },
  );

/** Silinen ilanı önbellekteki tüm listelerden anında çıkarır. */
export const removeListingFromCache = (qc: QueryClient, id: string) =>
  qc.setQueriesData<InfiniteData<ListingsPage>>(
    { queryKey: ['listings'] },
    data =>
      data && {
        ...data,
        pages: data.pages.map(p => ({
          ...p,
          listings: p.listings.filter(l => l.id !== id),
        })),
      },
  );
