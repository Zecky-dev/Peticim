import React, { useRef } from 'react';
import { Animated, Pressable, View, Text } from 'react-native';
import styles from './ListingItem.style';
import Icon from '@components/Icon';
import FittedImage from '@components/FittedImage';
import colors from '@utils/colors';

import moment from 'moment';
import 'moment/locale/tr';

import { useNavigation } from '@react-navigation/native';
import type { ListingItem as ListingItemType } from 'types/listing';
import type { AppNavigation } from 'types/navigation';

type ListingItemProps = {
  data: ListingItemType;
};

const ListingItem = ({ data }: ListingItemProps) => {
  const navigation = useNavigation<AppNavigation>();

  // Dokununca kart hafifçe küçülür, bırakınca yaylanarak yerine döner; sonra detay açılır.
  const scale = useRef(new Animated.Value(1)).current;
  const pressTo = (to: number, bouncy: boolean) =>
    bouncy
      ? Animated.spring(scale, {
          toValue: to,
          friction: 4,
          tension: 220,
          useNativeDriver: true,
        }).start()
      : Animated.timing(scale, {
          toValue: to,
          duration: 90,
          useNativeDriver: true,
        }).start();

  if (!data) return null;

  const timeAgo = moment(data.createdAt.toDate()).fromNow();
  const isMale = data.gender === 'male';
  const isResolved = data.status === 'resolved';
  const hasGender = data.gender === 'male' || data.gender === 'female';

  return (
    <Pressable
      onPressIn={() => pressTo(0.97, false)}
      onPressOut={() => pressTo(1, true)}
      onPress={() =>
        setTimeout(() => navigation.navigate('AdoptionDetails', { data }), 90)
      }
    >
    <Animated.View style={[styles.container, { transform: [{ scale }] }]}>
      <View style={isResolved ? styles.dim : undefined}>
      <View style={styles.imageContainer}>
        <FittedImage uri={data.images[0].url} />
        <View
          style={[
            styles.typeBadge,
            data.listingType === 'lost' && { backgroundColor: colors.error },
          ]}
        >
          <Icon
            name={data.listingType === 'lost' ? 'magnify' : 'hand-heart'}
            size={14}
            color={colors.white}
          />
          <Text style={styles.typeBadgeText}>
            {data.listingType === 'lost' ? 'Kayıp' : 'Sahiplendirme'}
          </Text>
        </View>
        {data.status !== 'pending' && (
          <View style={styles.viewsPill}>
            <Icon name="eye-outline" size={14} color={colors.white} />
            <Text style={styles.viewsText}>{data.views ?? 0}</Text>
          </View>
        )}
        <View style={styles.locationPill}>
          <Icon
            name="map-marker-outline"
            size={14}
            color={colors.primaryStrong}
          />
          <Text style={styles.locationText}>
            {data.address.district
              ? `${data.address.district}, ${data.address.city}`
              : data.address.city}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {data.title}
          </Text>
          {hasGender && (
            <View
              style={[
                styles.genderBadge,
                {
                  backgroundColor: isMale ? colors.maleSoft : colors.femaleSoft,
                },
              ]}
            >
              <Icon
                name={isMale ? 'gender-male' : 'gender-female'}
                size={15}
                color={isMale ? colors.male : colors.female}
              />
            </View>
          )}
        </View>
        <Text style={styles.breed} numberOfLines={1}>
          {[data.animalType, data.animalBreed].filter(Boolean).join(' - ')}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {data.description}
        </Text>

        <View style={styles.footer}>
          <View style={styles.chips}>
            {data.vaccinated === true && (
              <View
                style={[styles.chip, { backgroundColor: colors.successSoft }]}
              >
                <Icon name="needle" size={13} color="#0F7A3A" />
                <Text style={[styles.chipText, { color: '#0F7A3A' }]}>
                  Aşıları Tam
                </Text>
              </View>
            )}
            {data.sterilized === true && (
              <View style={[styles.chip, { backgroundColor: colors.infoSoft }]}>
                <Icon name="medical-bag" size={13} color="#0B63B8" />
                <Text style={[styles.chipText, { color: '#0B63B8' }]}>
                  Kısırlaştırılmış
                </Text>
              </View>
            )}
          </View>
          <View style={styles.time}>
            <Icon name="clock-outline" size={13} color={colors.iconMuted} />
            <Text style={styles.timeText}>{timeAgo}</Text>
          </View>
        </View>
      </View>
      </View>
      {isResolved && (
        <View pointerEvents="none" style={styles.stampWrap}>
          <View style={styles.stamp}>
            <Text style={styles.stampText}>
              {data.listingType === 'lost' ? 'Bulundu' : 'Sahiplendirildi'}
            </Text>
          </View>
        </View>
      )}
    </Animated.View>
    </Pressable>
  );
};

export default ListingItem;
