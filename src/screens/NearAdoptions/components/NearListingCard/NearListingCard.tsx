import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { FittedImage, Icon } from '@components';
import colors from '@utils/colors';
import type { ListingItem } from 'types/listing';
import styles from '../../NearAdoptions.style';

type NearListingCardProps = {
  item: ListingItem;
  /** Haritanın üstünde, alt menünün üzerinde yüzen kart olarak gösterilir. */
  floating?: boolean;
  bottomInset?: number;
  onPress: (item: ListingItem) => void;
};

/** Yakındaki ilan kartı (harita üstü ya da liste satırı). */
const NearListingCard = ({
  item,
  floating = false,
  bottomInset = 0,
  onPress,
}: NearListingCardProps) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[
        styles.card,
        floating && [
          styles.cardFloating,
          { bottom: 96 + Math.max(bottomInset, 10) },
        ],
      ]}
      onPress={() => onPress(item)}
    >
      <View style={styles.cardImage}>
        <FittedImage uri={item.images?.[0]?.url} />
      </View>
      <View style={styles.cardTexts}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.cardSub} numberOfLines={1}>
          {item.animalType} · {item.animalBreed}
        </Text>
        <View style={styles.cardMeta}>
          <Icon name="map-marker-outline" size={13} color={colors.iconMuted} />
          <Text style={styles.cardMetaText} numberOfLines={1}>
            {item.address.district
              ? `${item.address.district}, ${item.address.city}`
              : item.address.city}
          </Text>
        </View>
      </View>
      <View style={styles.cardGo}>
        <Icon name="chevron-right" size={22} color={colors.white} />
      </View>
    </TouchableOpacity>
);

export default NearListingCard;
