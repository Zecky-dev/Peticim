import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import colors from '@utils/colors';

type FittedImageProps = {
  uri: string;
  style?: ViewStyle;
};

/**
 * Fotoğrafı kırpmadan, tamamı görünecek şekilde gösterir. Boş kalan alanı aynı fotoğrafın
 * bulanık hali doldurur (dikey fotoğrafların yatay alanda kesilmesini önler).
 */
const FittedImage = ({ uri, style }: FittedImageProps) => (
  <View style={[styles.container, style]}>
    <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={25} />
    <View style={[StyleSheet.absoluteFill, styles.tint]} />
    <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="contain" />
  </View>
);

const styles = StyleSheet.create({
  container: { width: '100%', height: '100%', overflow: 'hidden', backgroundColor: colors.border },
  tint: { backgroundColor: 'rgba(0,0,0,0.12)' },
});

export default FittedImage;
