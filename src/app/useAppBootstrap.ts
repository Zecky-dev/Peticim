import { RefObject, useCallback, useEffect } from 'react';
import { Alert, BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '@env';
import { NavigationContainerRef, ParamListBase } from '@react-navigation/native';
import { getCurrentUser, updateFCMToken } from '@services/authService';
import {
  handleInitialNotification,
  handlePendingNotificationActions,
  listenFcmTokenRefreshService,
  listenForegroundNotifications,
  listenNotificationOpened,
  requestNotificationPermissionService,
  setNavigationRef,
  setupNotificationChannel,
  setupNotificationPressHandler,
} from '@services/notificationService';
import { reportError } from '@utils/errors';

type NavigationRef = RefObject<NavigationContainerRef<ParamListBase> | null>;

const initializeApp = async () => {
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
  await setupNotificationChannel();
  setupNotificationPressHandler();
  // iOS: onboarding'i daha önce tamamlamış kullanıcılar izin ekranını görmediği için burada iste.
  // Yeni kullanıcılara izin, onboarding'in bildirim adımında sorulur.
  const onboardingDone = await AsyncStorage.getItem('onboarding_completed');
  if (onboardingDone === 'true') requestNotificationPermissionService();
};

const confirmExit = () =>
  Alert.alert('Uygulamadan Çık', 'Uygulamadan çıkmak istiyor musunuz?', [
    { text: 'Hayır', style: 'cancel' },
    { text: 'Evet', style: 'destructive', onPress: () => BackHandler.exitApp() },
  ]);

/**
 * Uygulama açılışında bir kez kurulanlar: Google girişi, bildirim kanalı ve dinleyicileri,
 * Android geri tuşu (çıkış onayı). `onNavigationReady`, NavigationContainer'a verilir.
 */
export const useAppBootstrap = (navigationRef: NavigationRef) => {
  useEffect(() => {
    initializeApp().catch(error => reportError(error, 'initializeApp'));
    const unsubscribeToken = listenFcmTokenRefreshService(token =>
      updateFCMToken(getCurrentUser(), token),
    );
    const unsubscribeForeground = listenForegroundNotifications();
    const unsubscribeOpened = listenNotificationOpened();

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      // Geri gidilebiliyorsa doğrudan geri gidilir (başka bir dinleyicinin sırasına/davranışına bağlı kalmaz);
      // yalnızca kök ekranda çıkış sorulur.
      const nav = navigationRef.current;
      if (nav?.isReady() && nav.canGoBack()) {
        nav.goBack();
        return true;
      }
      confirmExit();
      return true;
    });

    return () => {
      unsubscribeToken();
      unsubscribeForeground();
      unsubscribeOpened();
      backHandler.remove();
    };
  }, [navigationRef]);

  return useCallback(async () => {
    if (!navigationRef.current) return;
    setNavigationRef(navigationRef.current);
    // Uygulama kapalıyken bildirime basılarak açıldıysa o bildirimin yönlendirmesi kaydedilir.
    await handleInitialNotification();
    await handlePendingNotificationActions();
  }, [navigationRef]);
};
