import { useAuth } from '@context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import {
  invalidateListings,
  removeListingFromCache,
  useListings,
} from '@hooks/useListings';
import React, { useMemo, useState } from 'react';
import { View, FlatList } from 'react-native';
import ListItem from './components/ListingItem';
import {
  EmptyList,
  Button,
  Icon,
  ListingSkeleton,
  ScreenHeader,
} from '@components';
import colors from '@utils/colors';
import LottieView from 'lottie-react-native';
import styles from './MyAdoptionListings.style';
import { useNavigation } from '@react-navigation/native';
import type { Filter } from 'types/common';
import type { AppNavigation } from 'types/navigation';

const MyAdoptionListings = () => {
  const { user } = useAuth();
  const navigation = useNavigation<AppNavigation>();
  const queryClient = useQueryClient();
  const filters = useMemo<Filter[]>(
    () => (user?.uid ? [{ field: 'userId', operator: '==', value: user.uid }] : []),
    [user?.uid],
  );
  // Kullanıcının kendi ilanları (onay bekleyenler dahil), sayfa sayfa.
  const {
    listings,
    isLoading,
    isError,
    fetchNextPage,
    refetch,
  } = useListings({ filters, onlyApproved: false, enabled: !!user?.uid });
  const hasLoadedOnce = !isLoading;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="İlanlarım" />
      <FlatList
        contentContainerStyle={[
          listings.length === 0
            ? styles.emptyListingContainer
            : styles.listingsContainer,
        ]}
        showsVerticalScrollIndicator={false}
        data={listings}
        renderItem={({ item }) => (
          <ListItem
            item={item}
            onDeleted={deletedId => {
              removeListingFromCache(queryClient, deletedId);
              invalidateListings(queryClient);
            }}
          />
        )}
        ListEmptyComponent={() => {
          if (!hasLoadedOnce) {
            return <ListingSkeleton />;
          }
          return (
            <View style={{padding: 16}}>
              <EmptyList
                image={
                  <LottieView
                    autoPlay
                    loop
                    source={require('@assets/lottie/notFound.json')}
                    style={styles.notFoundAnimation}
                  />
                }
                label={isError ? 'İlanlar yüklenemedi' : 'Henüz bir ilanın yok'}
                button={
                  isError ? (
                    <Button
                      label="Tekrar Dene"
                      shape="pill"
                      additionalStyles={{ container: { paddingHorizontal: 28 } }}
                      icon={<Icon name="refresh" size={20} color={colors.white} />}
                      onPress={() => refetch()}
                    />
                  ) : (
                    <Button
                      label="Yeni Bir İlan Ekle"
                      shape="pill"
                      additionalStyles={{ container: { paddingHorizontal: 28 } }}
                      icon={
                        <Icon
                          name="square-edit-outline"
                          size={20}
                          color={colors.white}
                        />
                      }
                      onPress={() =>
                        navigation.navigate('Tabs', { screen: 'AddAdoption' })
                      }
                    />
                  )
                }
              />
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onEndReachedThreshold={0.5}
        onEndReached={() => fetchNextPage()}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
};

export default MyAdoptionListings;
