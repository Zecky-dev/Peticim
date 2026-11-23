import React, { useRef, useState } from 'react';
import { FlatList, PermissionsAndroid, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { requestNotificationPermissionService } from '@services/notificationService';
import OnBoardingScreen from './components/OnBoardingScreen';
import { ONBOARDING_SLIDES } from './constants';
import styles from './Onboarding.style';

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

const OnBoarding = ({ onComplete }: OnBoardingProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const nextSlide = () => {
    const next = currentIndex + 1;
    if (next >= ONBOARDING_SLIDES.length) return;
    setCurrentIndex(next);
    listRef.current?.scrollToIndex({ index: next, animated: true });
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

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <FlatList
        ref={listRef}
        style={styles.onboardingList}
        contentContainerStyle={styles.onboardingContent}
        data={ONBOARDING_SLIDES}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <OnBoardingScreen
            data={item}
            onButtonPress={() => handleSlideAction(item.id)}
          />
        )}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default OnBoarding;
