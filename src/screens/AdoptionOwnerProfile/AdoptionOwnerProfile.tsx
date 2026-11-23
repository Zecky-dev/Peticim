import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { View, Image, Text, FlatList, TouchableOpacity } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { AppStackParamList } from 'types/navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import { getListingsByUserId } from '@services/listingService';
import {
  EmptyList,
  Icon,
  ListingItem as ListingCard,
  ListingSkeleton,
} from '@components';
import type { ListingItem } from 'types/listing';
import colors from '@utils/colors';
import styles from './AdoptionOwnerProfile.style';

const SKELETONS = [{ id: 's1' }, { id: 's2' }];

/** İlan sahibinin profili: avatar, ad, hakkında yazısı ve aktif ilanları. */
const AdoptionOwnerProfile = () => {
  const route =
    useRoute<RouteProp<AppStackParamList, 'AdoptionOwnerProfile'>>();
  const navigation = useNavigation();
  const { ownerData } = route.params;
  const insets = useSafeAreaInsets();
  const { data, isLoading: loading } = useQuery({
    queryKey: ['ownerListings', ownerData?.id],
    queryFn: () => getListingsByUserId(ownerData!.id),
    enabled: !!ownerData?.id,
  });
  const userListings = data ?? [];

  if (!ownerData) return null;

  const header = (
    <View>
      <View style={[styles.hero, { paddingTop: insets.top + 56 }]}>
        <View style={styles.avatarRing}>
          <Image
            source={
              ownerData.profilePicture?.url
                ? { uri: ownerData.profilePicture.url }
                : require('@assets/images/avatar_default.png')
            }
            style={styles.avatar}
          />
        </View>
        <Text style={styles.nameSurname} numberOfLines={1}>
          {ownerData.name} {ownerData.surname}
        </Text>
        {!!ownerData.bio && <Text style={styles.bioText}>{ownerData.bio}</Text>}
        <View style={styles.statPill}>
          <Icon name="paw" size={15} color={colors.primaryStrong} />
          <Text style={styles.statText}>
            {loading ? '...' : userListings.filter(l => l.status !== 'resolved').length} aktif ilan
          </Text>
        </View>
      </View>
      <Text style={styles.sectionTitle}>İlanları</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={loading ? SKELETONS : userListings}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        renderItem={({ item }) =>
          loading ? (
            <View style={styles.cardWrapper}>
              <ListingSkeleton />
            </View>
          ) : (
            <View style={styles.cardWrapper}>
              <ListingCard data={item as ListingItem} />
            </View>
          )
        }
        ListEmptyComponent={
          loading ? null : (
            <EmptyList
              label="İlanı bulunmuyor"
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
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.backButton, { top: insets.top + 8 }]}
        onPress={() => navigation.goBack()}
      >
        <Icon name="chevron-left" size={26} color={colors.primaryStrong} />
      </TouchableOpacity>
    </View>
  );
};

export default AdoptionOwnerProfile;
