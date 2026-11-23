import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import { EmptyList, ListingItem } from '@components';
import { useAuth } from '@context/AuthContext';
import { useFavoriteListings } from '@hooks/useListings';
import { useHideTabBarOnScroll } from '@utils/tabBarEvents';
import styles from './Favorites.style';

/** Kullanıcının favori ilanları. */
const Favorites = () => {
  const { userDetails } = useAuth();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const tabScroll = useHideTabBarOnScroll();
  // Favoriler 10'arlı dilimlerle okunur; kimlik listesi değişince (favori ekle/çıkar) yeniden yüklenir.
  const { listings, fetchNextPage, refetch } = useFavoriteListings(
    userDetails?.favorites,
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        {...tabScroll}
        data={listings}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={listings.length ? styles.content : styles.empty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onEndReachedThreshold={0.5}
        onEndReached={() => fetchNextPage()}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await refetch();
          setRefreshing(false);
        }}
        ListHeaderComponent={<Text style={styles.title}>Favorilerim</Text>}
        renderItem={({ item }) => <ListingItem data={item} />}
        ListEmptyComponent={
          <EmptyList
            label="Favori ilanın bulunamadı"
            image={
              <LottieView
                autoPlay
                loop
                source={require('@assets/lottie/notFound.json')}
                style={styles.notFoundAnimation}
              />
            }
          />
        }
      />
    </View>
  );
};

export default Favorites;
