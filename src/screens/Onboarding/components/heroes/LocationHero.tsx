import React from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import { useFloat } from './useFloat';

const fish = require('@assets/images/onboarding_fish.jpg');
const bird = require('@assets/images/onboarding_bird.jpg');

type PinProps = {
  photo: number;
  label: string;
  tint: string;
  soft: string;
  style: object;
};

/** Haritada fotoğraflı işaret: köşeli fotoğraf, altında ok ucu ve mesafe etiketi. */
const Pin = ({ photo, label, tint, soft, style }: PinProps) => (
  <Animated.View style={[styles.pin, style]}>
    <View style={[styles.pinPhotoWrap, { borderColor: tint }]}>
      <Image source={photo} style={styles.pinPhoto} />
    </View>
    <View style={[styles.pinTail, { borderTopColor: tint }]} />
    <View style={[styles.pinLabel, { backgroundColor: soft }]}>
      <Text style={[styles.pinLabelText, { color: tint }]}>{label}</Text>
    </View>
  </Animated.View>
);

/** Konum: sokak ızgarası çizilmiş bir harita kartı; üzerinde yakındaki iki ilanın işareti ve "sen" oku. */
const LocationHero = () => {
  const floatA = useFloat(5, 2600);
  const floatB = useFloat(6, 2900, 500);

  return (
    <View style={styles.root}>
      <View style={styles.map}>
        {/* Parklar ve yollar */}
        <View style={[styles.park, { top: 18, left: 18, width: 70, height: 46 }]} />
        <View style={[styles.park, { bottom: 24, right: 20, width: 84, height: 52 }]} />
        <View style={[styles.road, { top: 96, left: 0, right: 0, height: 14 }]} />
        <View style={[styles.road, { top: 180, left: 0, right: 0, height: 10 }]} />
        <View style={[styles.road, { left: 70, top: 0, bottom: 0, width: 12 }]} />
        <View style={[styles.road, { left: 190, top: 0, bottom: 0, width: 10 }]} />
        <View style={[styles.road, styles.diagonal]} />

        <View style={styles.you}>
          <Icon name="navigate" type="ion" size={26} color={colors.info} />
        </View>
      </View>

      <Pin
        photo={fish}
        label="Sahiplendirme · 0,8 km"
        tint={colors.primaryLight}
        soft={colors.primarySoft}
        style={[styles.pinA, { transform: [{ translateY: floatA }] }]}
      />
      <Pin
        photo={bird}
        label="Kayıp · 2,1 km"
        tint={colors.error}
        soft={colors.errorSoft}
        style={[styles.pinB, { transform: [{ translateY: floatB }] }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { width: 300, height: 300, alignItems: 'center', justifyContent: 'center' },
  map: {
    width: 286,
    height: 270,
    borderRadius: 26,
    backgroundColor: '#E6EDF9',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D5DFF0',
  },
  park: { position: 'absolute', borderRadius: 12, backgroundColor: '#CDEBD3' },
  road: { position: 'absolute', backgroundColor: colors.white },
  diagonal: { top: 60, left: -40, width: 400, height: 9, transform: [{ rotate: '24deg' }] },
  you: { position: 'absolute', left: 100, top: 200 },
  pin: { position: 'absolute', alignItems: 'center' },
  pinA: { top: 26, left: 36 },
  pinB: { top: 118, right: 26 },
  pinPhotoWrap: {
    width: 58,
    height: 58,
    borderRadius: 14,
    borderWidth: 3,
    overflow: 'hidden',
    backgroundColor: colors.white,
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  pinPhoto: { width: '100%', height: '100%' },
  pinTail: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  pinLabel: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 },
  pinLabelText: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 10 },
});

export default LocationHero;
