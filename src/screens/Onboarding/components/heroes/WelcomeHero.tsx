import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import colors from '@utils/colors';
import MiniListingCard from './MiniListingCard';
import { useFloat } from './useFloat';

const dog = require('@assets/images/onboarding_dog.jpg');
const cat = require('@assets/images/onboarding_cat.jpg');

/** Karşılama: iki ilan türünü (kayıp ve sahiplendirme) üst üste duran iki kartla gösterir. */
const WelcomeHero = () => {
  const floatBack = useFloat(5, 2800, 300);
  const floatFront = useFloat(6, 2500);

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.back, { transform: [{ translateY: floatBack }, { rotate: '-4deg' }] }]}>
        <MiniListingCard
          photo={cat}
          badge="Kayıp"
          badgeColor={colors.error}
          title="Üç renkli kedi aranıyor"
          meta="Kedi · Üç renkli"
          width={140}
          photoHeight={140}
        />
      </Animated.View>
      <Animated.View style={[styles.front, { transform: [{ translateY: floatFront }, { rotate: '4deg' }] }]}>
        <MiniListingCard
          photo={dog}
          badge="Sahiplendirme"
          badgeColor={colors.primaryLight}
          title="Border Collie yuva arıyor"
          meta="Köpek · Border Collie"
          width={140}
          photoHeight={140}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { width: 300, height: 300 },
  back: { position: 'absolute', top: 14, left: 6 },
  front: { position: 'absolute', top: 62, right: 6 },
});

export default WelcomeHero;
