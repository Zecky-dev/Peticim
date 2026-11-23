import React, { useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Swiper from 'react-native-swiper';
import { CircleButton, GradientShade, Icon } from '@components';
import colors from '@utils/colors';
import type { ListingItem } from 'types/listing';
import ImageViewer from '../ImageViewer';
import styles from '../../AdoptionDetails.style';

type HeroGalleryProps = {
  listing: ListingItem;
  isOwner: boolean;
  isFavorited: boolean;
  onReport: () => void;
  onToggleFavorite: () => void;
};

/** Üstteki fotoğraf galerisi: kaydırma, tam ekran görüntüleyici, geri/rapor/favori düğmeleri, başlık. */
const HeroGallery = ({
  listing,
  isOwner,
  isFavorited,
  onReport,
  onToggleFavorite,
}: HeroGalleryProps) => {
  const insets = useSafeAreaInsets();
  const [imageIndex, setImageIndex] = useState(0);
  const [viewerVisible, setViewerVisible] = useState(false);
  const isMale = listing.gender === 'male';
  const hasGender = !!listing.gender;

  return (
    <View style={styles.imageSwiperContainer}>
      <Swiper
        horizontal
        loop={false}
        height={380}
        showsPagination={false}
        style={{ backgroundColor: colors.gray }}
        onIndexChanged={setImageIndex}
      >
        {listing.images.map(image => (
          <TouchableOpacity
            key={image.publicId}
            activeOpacity={0.95}
            onPress={() => setViewerVisible(true)}
          >
            <View style={styles.image}>
              <Image
                source={{ uri: image.url }}
                style={styles.image}
                resizeMode="cover"
              />
            </View>
          </TouchableOpacity>
        ))}
      </Swiper>
      <GradientShade position="top" height={130} maxOpacity={0.5} />
      <GradientShade height={230} />

      <View style={[styles.topButtons, { top: insets.top + 8 }]} pointerEvents="box-none">
        <CircleButton
          backgroundColor={colors.black_50}
          iconColor={colors.white}
          iconName="chevron-left"
          iconSize={28}
          size={44}
        />
        <View style={styles.topButtonsRight}>
          {!isOwner && (
            <CircleButton
              onPress={onReport}
              backgroundColor={colors.black_50}
              iconColor={colors.white}
              iconName="flag-outline"
              iconType="ion"
              iconSize={22}
              size={44}
            />
          )}
          {listing.status !== 'pending' && (
            <CircleButton
              onPress={onToggleFavorite}
              backgroundColor={colors.black_50}
              iconColor={isFavorited ? colors.error : colors.white}
              iconName={isFavorited ? 'heart' : 'heart-outline'}
              iconType="ion"
              iconSize={22}
              size={44}
            />
          )}
        </View>
      </View>

      <View style={styles.heroInfo} pointerEvents="none">
        <View style={styles.heroTitleRow}>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {listing.title}
          </Text>
          {hasGender && (
            <View
              style={[
                styles.heroGender,
                { backgroundColor: isMale ? colors.maleSoft : colors.femaleSoft },
              ]}
            >
              <Icon
                name={isMale ? 'gender-male' : 'gender-female'}
                size={18}
                color={isMale ? colors.male : colors.female}
              />
            </View>
          )}
        </View>
        <Text style={styles.heroSub}>
          {listing.animalBreed}
          {listing.age ? `  •  ${listing.age} Yaşında` : ''}
        </Text>
      </View>

      {listing.images.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {listing.images.map((image, index) => (
            <View
              key={image.publicId}
              style={[styles.dot, index === imageIndex && styles.dotActive]}
            />
          ))}
        </View>
      )}

      <ImageViewer
        visible={viewerVisible}
        images={listing.images}
        initialIndex={imageIndex}
        onClose={() => setViewerVisible(false)}
      />
    </View>
  );
};

export default HeroGallery;
