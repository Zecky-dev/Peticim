import { useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@context/AuthContext';
import { useLoading } from '@context/LoadingContext';
import { incrementViewsInCache } from '@hooks/useListings';
import {
  deleteListing,
  registerListingView,
  setFavorite,
} from '@services/listingService';
import { maybeRequestReview } from '@utils/appReview';
import type { ListingItem } from 'types/listing';
import type { User } from 'types/user';
import type { AppNavigation } from 'types/navigation';
import { callPhone, openWhatsapp } from '@services/contactService';
import { MapProvider, MapTarget, openInMaps } from '@services/mapService';

/** İlan detayındaki kullanıcı eylemleri: görüntülenme, favori, sil, ara, WhatsApp, harita. */
export const useListingActions = (listing: ListingItem, owner: User | null) => {
  const navigation = useNavigation<AppNavigation>();
  const queryClient = useQueryClient();
  const { user, userDetails, refreshUserDetails } = useAuth();
  const { showLoading, hideLoading } = useLoading();
  const [isFavorited, setIsFavorited] = useState(false);
  const favoritePending = useRef(false);
  const [mapSheetVisible, setMapSheetVisible] = useState(false);

  const isOwner = listing.userId === user?.uid;

  // Görüntülenme: ilan sahibi dışındaki kullanıcı için, günde en çok bir kez sayılır.
  useEffect(() => {
    if (!user?.uid || isOwner || listing.status !== 'approved') return;
    registerListingView(listing.id, user.uid).then(counted => {
      if (counted) incrementViewsInCache(queryClient, listing.id);
    });
  }, [listing.id, listing.status, isOwner, user?.uid, queryClient]);

  useEffect(() => {
    if (userDetails?.favorites) {
      setIsFavorited(userDetails.favorites.includes(listing.id));
    }
  }, [userDetails?.favorites, listing.id]);

  // İyimser güncelleme: kalp anında değişir, istek arkada gider; başarısız olursa eski haline döner.
  const toggleFavoriteListing = async () => {
    if (favoritePending.current) return;
    favoritePending.current = true;
    const next = !isFavorited;
    setIsFavorited(next);
    const ok = await setFavorite(listing.id, user?.uid, next);
    favoritePending.current = false;
    if (!ok) {
      setIsFavorited(!next);
      return;
    }
    if (next) maybeRequestReview('favorite_added');
    refreshUserDetails();
  };

  const confirmDelete = () =>
    Alert.alert(
      'İlanı Sil',
      'Bu ilanı silmek istediğine emin misin?',
      [
        { text: 'Hayır', style: 'cancel' },
        {
          text: 'Evet',
          style: 'destructive',
          onPress: async () => {
            try {
              showLoading();
              if (!(await deleteListing(listing.id, userDetails?.id))) return;
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'Tabs',
                      params: {
                        screen: 'AdoptionStacks',
                        params: {
                          screen: 'Adoptions',
                          params: { shouldRefresh: true },
                        },
                      },
                    },
                  ],
                }),
              );
            } finally {
              hideLoading();
            }
          },
        },
      ],
      { cancelable: true },
    );

  const callOwner = () => callPhone(listing.phone);

  const messageOnWhatsapp = () =>
    openWhatsapp(
      listing.phone,
      `Merhaba ${owner?.name ?? ''}, Peticim'den gördüğüm "${listing.title}" isimli ilanınız ile ilgileniyorum.`,
    );

  // Konumu harita uygulamasında aç: Android'de sistem seçici, iOS'ta Apple/Google seçimi.
  const mapTarget: MapTarget = {
    latitude: listing.address?.latitude,
    longitude: listing.address?.longitude,
    query: [listing.address?.district, listing.address?.city]
      .filter(Boolean)
      .join(', '),
    label: listing.title,
  };

  const openMap = () =>
    Platform.OS === 'android'
      ? openInMaps(mapTarget, 'system')
      : setMapSheetVisible(true);

  const openMapWith = (provider: MapProvider) => {
    setMapSheetVisible(false);
    openInMaps(mapTarget, provider);
  };

  return {
    isOwner,
    isFavorited,
    toggleFavoriteListing,
    confirmDelete,
    callOwner,
    messageOnWhatsapp,
    mapSheetVisible,
    closeMapSheet: () => setMapSheetVisible(false),
    openMap,
    openMapWith,
  };
};
