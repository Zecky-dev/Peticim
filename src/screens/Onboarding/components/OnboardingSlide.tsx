import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import colors from '@utils/colors';
import type { OnBoardingSlide } from '../types';
import WelcomeHero from './heroes/WelcomeHero';
import LocationHero from './heroes/LocationHero';
import NotificationsHero from './heroes/NotificationsHero';
import ReadyHero from './heroes/ReadyHero';

/** Görsellerin tasarım boyutu (kare, px) ve metin alanının sabit yüksekliği: tüm adımlarda başlık aynı yerde durur. */
export const HERO_SIZE = 300;
export const TEXT_AREA_HEIGHT = 132;
/** Görsel ile başlık arasındaki boşluk. */
export const HERO_TEXT_GAP = 20;

type OnboardingSlideProps = {
  data: OnBoardingSlide;
  index: number;
  width: number;
  /** Görselin ekran yüksekliğine göre ölçeği (küçük ekranlarda küçülür). */
  scale: number;
  /** Kaydırma konumu (px); kaydırırken görsel ve metin hafif paralaks ile kayar/solar. */
  scrollX: Animated.Value;
};

const HEROES = {
  welcome: WelcomeHero,
  location: LocationHero,
  notifications: NotificationsHero,
  ready: ReadyHero,
} as const;

const OnboardingSlide = ({ data, index, width, scale, scrollX }: OnboardingSlideProps) => {
  const Hero = HEROES[data.hero];
  const range = [(index - 1) * width, index * width, (index + 1) * width];

  const heroStyle = {
    opacity: scrollX.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' }),
    transform: [
      { translateX: scrollX.interpolate({ inputRange: range, outputRange: [width * 0.3, 0, -width * 0.3] }) },
      { scale: scrollX.interpolate({ inputRange: range, outputRange: [0.8 * scale, scale, 0.8 * scale], extrapolate: 'clamp' }) },
    ],
  };
  const textStyle = {
    opacity: scrollX.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' }),
    transform: [{ translateX: scrollX.interpolate({ inputRange: range, outputRange: [width * 0.12, 0, -width * 0.12] }) }],
  };

  return (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.heroArea, { height: HERO_SIZE * scale }]}>
        <Animated.View style={heroStyle}>
          <Hero />
        </Animated.View>
      </View>
      <Animated.View style={[styles.textArea, textStyle]}>
        <Text style={styles.title}>{data.title}</Text>
        <Text style={styles.subTitle}>{data.subTitle}</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  slide: {},
  // Görselin yerleşim kutusu ölçeğe göre küçülür; görsel kutudan taşarsa ortalanmış kalır.
  heroArea: { alignItems: 'center', justifyContent: 'center' },
  textArea: { height: TEXT_AREA_HEIGHT, marginTop: HERO_TEXT_GAP, paddingHorizontal: 32, alignItems: 'center' },
  title: {
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 36,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subTitle: {
    marginTop: 12,
    fontFamily: 'Comfortaa-Medium',
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 23,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default OnboardingSlide;
