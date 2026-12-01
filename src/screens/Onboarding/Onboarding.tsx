import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  PermissionsAndroid,
  Platform,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { requestNotificationPermissionService } from '@services/notificationService';
import { Button, Icon } from '@components';
import { useBottomInset } from '@hooks/useBottomInset';
import { useTopInset } from '@hooks/useTopInset';
import colors from '@utils/colors';
import OnboardingSlide, {
  HERO_SIZE,
  HERO_TEXT_GAP,
  TEXT_AREA_HEIGHT,
} from './components/OnboardingSlide';
import { ONBOARDING_SLIDES } from './constants';
import type { OnBoardingSlide } from './types';
import styles from './Onboarding.style';

const appIcon = require('@assets/images/logo_icon.png');

type OnBoardingProps = {
  onComplete: () => void;
};

const LOCATION_PERMISSION = {
  title: 'Konum İzni',
  message:
    'Peticim yakınınızdaki hayvanları gösterebilmek için konum izni istiyor.',
  buttonNeutral: 'Sonra Sor',
  buttonNegative: 'İptal',
  buttonPositive: 'İzin Ver',
};

const NOTIFICATION_PERMISSION = {
  title: 'Bildirim İzni',
  message:
    'İlanlar ile ilgili güncellemeleri iletebilmek için bildirim iznine ihtiyaç bulunuyor.',
  buttonNegative: 'İptal',
  buttonPositive: 'İzin Ver',
};

const LAST_INDEX = ONBOARDING_SLIDES.length - 1;

/** Üst çubuk ve düğmeler için ayrılan yaklaşık yükseklik; kalan alana görsel + metin sığdırılır. */
const RESERVED_HEIGHT = 522;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const OnBoarding = ({ onComplete }: OnBoardingProps) => {
  const { width, height } = useWindowDimensions();
  const topInset = useTopInset(0);
  const bottomInset = useBottomInset(16);
  const heroScale = clamp((height - RESERVED_HEIGHT) / HERO_SIZE, 0.6, 1.1);
  const slideHeight = HERO_SIZE * heroScale + HERO_TEXT_GAP + TEXT_AREA_HEIGHT;
  const [currentIndex, setCurrentIndex] = useState(0);
  const listRef =
    useRef<React.ElementRef<typeof Animated.FlatList<OnBoardingSlide>>>(null);

  // Slaytların paralaksı için yerel sürücülü kaydırma konumu.
  const scrollX = useRef(new Animated.Value(0)).current;

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: true },
  );

  const onMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const goTo = useCallback((index: number) => {
    setCurrentIndex(index);
    listRef.current?.scrollToIndex({ index, animated: true });
  }, []);

  const nextSlide = () => {
    if (currentIndex < LAST_INDEX) goTo(currentIndex + 1);
  };

  // İzin reddedilse ya da hata olsa da akış devam eder: izinler sonradan da istenebilir.
  const askAndroidPermission = async (
    permission: Parameters<typeof PermissionsAndroid.request>[0],
    rationale: Parameters<typeof PermissionsAndroid.request>[1],
  ) => {
    try {
      await PermissionsAndroid.request(permission, rationale);
    } catch {
      // izin ekranı açılamadı; kullanıcı yine de devam edebilir
    }
  };

  const requestLocationPermission = () =>
    askAndroidPermission(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      LOCATION_PERMISSION,
    );

  const requestNotificationPermission = () =>
    Platform.OS === 'ios'
      ? requestNotificationPermissionService()
      : askAndroidPermission(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          NOTIFICATION_PERMISSION,
        );

  const handleSlideAction = async (slideId: number) => {
    if (slideId === 2) await requestLocationPermission();
    if (slideId === 3) await requestNotificationPermission();
    if (slideId === ONBOARDING_SLIDES.length) {
      onComplete();
      return;
    }
    nextSlide();
  };

  const slide = ONBOARDING_SLIDES[currentIndex];
  const isLast = currentIndex === LAST_INDEX;

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: topInset }]}>
        <View style={styles.brand}>
          <Image source={appIcon} style={styles.brandIcon} />
          <Text style={styles.brandText}>Peticim</Text>
        </View>
        {!isLast && (
          <TouchableOpacity
            style={styles.skip}
            activeOpacity={0.7}
            onPress={onComplete}
            hitSlop={8}
          >
            <Text style={styles.skipText}>Atla</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Görsel, başlık ve açıklama bir bütün olarak ortalanır; düğmeler altta kalır. */}
      <View style={styles.middle}>
        <Animated.FlatList
          ref={listRef}
          style={[styles.list, { height: slideHeight }]}
          data={ONBOARDING_SLIDES}
          keyExtractor={item => String(item.id)}
          renderItem={({ item, index }) => (
            <OnboardingSlide
              data={item}
              index={index}
              width={width}
              scale={heroScale}
              scrollX={scrollX}
            />
          )}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumEnd}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: bottomInset }]}>
        <Button
          label={slide.buttonText}
          backgroundColor={colors.primaryLight}
          additionalStyles={{ container: styles.cta }}
          rightIcon={<Icon name="arrow-right" size={22} color={colors.white} />}
          onPress={() => handleSlideAction(slide.id)}
        />
        {/* İkincil seçenek olmayan adımlarda da aynı yükseklik ayrılır: düğme yerinden oynamaz. */}
        <View style={styles.secondary}>
          {slide.secondaryText ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={nextSlide}
              hitSlop={8}
            >
              <Text style={styles.secondaryText}>{slide.secondaryText}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default OnBoarding;
