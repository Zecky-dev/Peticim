import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getNearbyListings } from '@services/listingService';
import useLocation from '@hooks/useLocation';
import type { ListingItem } from 'types/listing';

export const NEARBY_RADIUS_KM = 5;

type Coordinates = { latitude: number; longitude: number };

/** Cihaz konumunu alır ve çevredeki onaylı ilanları getirir. */
export const useNearbyListings = () => {
  const { getLocationInfo } = useLocation();
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);

  const locate = useCallback(async () => {
    const info = await getLocationInfo();
    if (info) setCoordinates({ latitude: info.latitude, longitude: info.longitude });
  }, [getLocationInfo]);

  useEffect(() => {
    locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- konum yalnızca ekran açılırken alınır
  }, []);

  // Konum ~100 m'ye yuvarlanarak anahtarlanır: aynı yerde tekrar açınca Firestore'a yeniden gidilmez.
  const { data: nearbyListings = [] } = useQuery<ListingItem[]>({
    queryKey: [
      'nearby',
      coordinates?.latitude.toFixed(3) ?? null,
      coordinates?.longitude.toFixed(3) ?? null,
      NEARBY_RADIUS_KM,
    ],
    queryFn: () => getNearbyListings(coordinates!, NEARBY_RADIUS_KM),
    enabled: !!coordinates,
    staleTime: 2 * 60_000,
  });

  return { coordinates, nearbyListings, locate };
};
