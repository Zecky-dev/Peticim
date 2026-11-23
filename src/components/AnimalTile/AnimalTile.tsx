import React from 'react';
import {
  ImageBackground,
  ImageSourcePropType,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import Icon from '@components/Icon';
import GradientShade from '@components/GradientShade';
import colors from '@utils/colors';
import styles from './AnimalTile.style';

type AnimalTileProps = {
  label: string;
  image: ImageSourcePropType;
  selected: boolean;
  onPress: () => void;
  subtitle?: string;
  /** Kutucuk boyutu (varsayılan 88x88). */
  width?: ViewStyle['width'];
  height?: number;
};

/** Hayvan türü kutucuğu: tür fotoğrafı, alt yazı ve seçiliyken halka + onay rozeti. */
const AnimalTile = ({
  label,
  image,
  selected,
  onPress,
  subtitle,
  width = 88,
  height = 88,
}: AnimalTileProps) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    style={[styles.tile, { width, height }]}
  >
    <ImageBackground source={image} style={styles.image} resizeMode="cover">
      <GradientShade height={56} maxOpacity={0.8} />
      <View style={styles.labelBox}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        {!!subtitle && (
          <Text style={styles.sub} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </ImageBackground>
    {selected && <View pointerEvents="none" style={styles.ring} />}
    {selected && (
      <View style={styles.check}>
        <Icon name="check" size={13} color={colors.white} />
      </View>
    )}
  </TouchableOpacity>
);

export default AnimalTile;
