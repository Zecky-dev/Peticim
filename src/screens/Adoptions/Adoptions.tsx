import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, View } from 'react-native';
import { useTopInset } from '@hooks/useTopInset';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import LottieView from 'lottie-react-native';
import { Button, EmptyList, Icon, ListingItem, ListingSkeleton } from '@components';
import { invalidateListings } from '@hooks/useListings';
import colors from '@utils/colors';
import { useHideTabBarOnScroll, useTabReselect } from '@utils/tabBarEvents';
import type { AppNavigation } from 'types/navigation';
import FilterModal from './components/FilterModal';
import HeaderBell from './components/HeaderBell';
import HeaderLogo from './components/HeaderLogo';
import ListHeader from './components/ListHeader';
import { SKELETON_DATA } from './constants';
import { useAdoptionFilters } from './hooks/useAdoptionFilters';
import { useAdoptionList } from './hooks/useAdoptionList';
import { getSingleAnimalType } from './utils';
import styles from './Adoptions.style';

type AdoptionsRoute = RouteProp<
  { Adoptions: { shouldRefresh?: boolean } | undefined },
  'Adoptions'
>;

const Adoptions = () => {
  const route = useRoute<AdoptionsRoute>();
  const navigation = useNavigation<AppNavigation>();
  const topInset = useTopInset(4);
  const queryClient = useQueryClient();
  const tabScroll = useHideTabBarOnScroll();

  const filterState = useAdoptionFilters();
  const { filters, listingType, warmUpCities } = filterState;
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // Liste kayınca başlığın altına ince bir gölge gelir (parlayan geçiş yerine sade bir ayrım).
  const [scrolled, setScrolled] = useState(false);
  const listRef = useRef<FlatList>(null);

  // Girişten sonra önceki ekrandan kalan odak arama alanına geçip klavyeyi açmasın.
  useEffect(() => {
    Keyboard.dismiss();
  }, []);
  const scrollOffset = useRef(0);

  // Süzgeç değişince liste kendiliğinden yeniden yüklenir (TanStack Query anahtarı değişir).
  const { listings, isLoading, isError, fetchNextPage, refetch } =
    useAdoptionList(filters, listingType, searchText);

  useEffect(() => {
    warmUpCities();
  }, [warmUpCities]);

  const scrollToTop = useCallback(
    () => listRef.current?.scrollToOffset({ offset: 0, animated: true }),
    [],
  );

  // İlanlar sekmesine (zaten açıkken) tekrar dokunma: listenin başına git ve son hâlini getir.
  useTabReselect('AdoptionStacks', () => {
    scrollToTop();
    invalidateListings(queryClient);
    refetch();
  });

  const shouldRefresh = route.params?.shouldRefresh;
  useFocusEffect(
    useCallback(() => {
      if (shouldRefresh) {
        // Yeni ilan eklendi: tüm ilan listelerini bayat yap, bu listeyi hemen yenile.
        invalidateListings(queryClient);
        refetch().then(scrollToTop);
        navigation.setParams({ shouldRefresh: false });
      } else {
        listRef.current?.scrollToOffset({
          offset: scrollOffset.current,
          animated: false,
        });
      }
    }, [shouldRefresh, navigation, queryClient, refetch, scrollToTop]),
  );

  const handleScroll = (offsetY: number) => {
    scrollOffset.current = offsetY;
    const isScrolled = offsetY > 8;
    setScrolled(prev => (prev === isScrolled ? prev : isScrolled));
  };

  const refresh = () => {
    setRefreshing(true);
    // Kategoriler 10 dk önbellekte tutulur; çekerek yenilemede süreyi beklemeden güncellenir.
    // Hata olursa (yedek listeye düşülür) yenilemeyi bozmasın diye yutulur.
    const categories = queryClient
      .refetchQueries({ queryKey: ['animalCategories'] })
      .catch(() => undefined);
    Promise.all([refetch(), categories]).finally(() => setRefreshing(false));
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: topInset },
          scrolled && styles.headerScrolled,
        ]}
      >
        <HeaderLogo />
        <HeaderBell onPress={() => navigation.navigate('Notifications')} />
      </View>

      <FlatList
        ref={listRef}
        {...tabScroll}
        onScroll={e => handleScroll(e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={16}
        contentContainerStyle={
          listings.length === 0
            ? styles.emptyListingContainer
            : styles.listingsContentContainer
        }
        data={isLoading ? SKELETON_DATA : listings}
        renderItem={({ item }) =>
          'skeleton' in item ? (
            <ListingSkeleton />
          ) : (
            <ListingItem data={item} />
          )
        }
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        onEndReachedThreshold={0.5}
        onEndReached={fetchNextPage}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshing={refreshing}
        onRefresh={refresh}
        ListHeaderComponent={
          <ListHeader
            searchText={searchText}
            onSearchChange={setSearchText}
            onOpenFilters={filterState.openModal}
            isFiltered={filterState.isFiltered}
            selectedAnimal={getSingleAnimalType(filters)}
            onSelectAnimal={filterState.quickSelectAnimal}
            listingType={listingType}
          />
        }
        ListEmptyComponent={
          isLoading ? null : (
            <EmptyList
              label={isError ? 'İlanlar yüklenemedi' : 'İlan bulunamadı'}
              button={
                isError ? (
                  <Button
                    label="Tekrar Dene"
                    shape="pill"
                    additionalStyles={{ container: { paddingHorizontal: 28 } }}
                    icon={<Icon name="refresh" size={20} color={colors.white} />}
                    onPress={() => refetch()}
                  />
                ) : undefined
              }
              image={
                <LottieView
                  autoPlay
                  loop
                  source={require('@assets/lottie/notFound.json')}
                  style={styles.notFoundAnimation}
                />
              }
            />
          )
        }
      />

      <FilterModal state={filterState} />
    </View>
  );
};

export default Adoptions;
