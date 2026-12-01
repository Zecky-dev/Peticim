import { cm } from '@services/firebase';
import { maybeRequestReview } from '@utils/appReview';
import { reportError } from '@utils/errors';
import { Platform } from 'react-native';
import {
  getToken,
  onTokenRefresh,
  onMessage,
  onNotificationOpenedApp,
  setBackgroundMessageHandler,
  getInitialNotification,
  requestPermission,
  registerDeviceForRemoteMessages,
  AuthorizationStatus,
} from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, Event, EventType } from '@notifee/react-native';
import {
  NavigationContainerRef,
  CommonActions,
  ParamListBase,
} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addStoredNotification, PushData } from '@utils/notificationStore';

// Notification action types
export enum NotificationActionType {
  LISTING_APPROVED = 'listing_approved',
  LISTING_REJECTED = 'listing_rejected',
}

// Navigation reference
let navigationRef: NavigationContainerRef<ParamListBase> | null = null;
export const setNavigationRef = (ref: NavigationContainerRef<ParamListBase>) => {
  navigationRef = ref;
};

// Notification channel setup
export const setupNotificationChannel = async () => {
  try {
    await notifee.createChannel({
      id: 'default',
      name: 'Peticim Bildirimleri',
      importance: AndroidImportance.HIGH,
      sound: 'default',
    });
  } catch (error) {
    reportError(error, 'setupNotificationChannel');
  }
};

const PENDING_KEY = 'pendingNotificationAction';

// Bildirim türüne göre hedef ekran. Yığın sıfırlanmaz; mevcut gezinme korunur.
const handleNotificationAction = async (notificationData: PushData) => {
  const nav = navigationRef;
  // Gezinme hazır değilse ya da kullanıcı giriş yapmamışsa (ana yığın yok) eylem sonra uygulanmak üzere saklanır.
  const loggedIn = !!nav?.isReady() && nav.getRootState()?.routeNames?.includes('Tabs');
  if (!nav || !loggedIn) {
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(notificationData));
    return;
  }

  try {
    const actionType =
      notificationData.actionType ||
      notificationData.type ||
      notificationData.action;

    switch (actionType) {
      case NotificationActionType.LISTING_APPROVED:
        nav.dispatch(
          CommonActions.navigate({
            name: 'Tabs',
            params: {
              screen: 'AdoptionStacks',
              params: { screen: 'Adoptions', params: { shouldRefresh: true } },
            },
          }),
        );
        // "İlanınız onaylandı" bildiriminden gelen kullanıcı memnun bir andadır: değerlendirme iste.
        setTimeout(() => maybeRequestReview('listing_approved'), 2000);
        break;
      case NotificationActionType.LISTING_REJECTED:
        // Ret nedeni ve ilan durumu kullanıcının kendi ilanlarında görünür.
        nav.dispatch(CommonActions.navigate({ name: 'MyAdoptionListings' }));
        break;
      default:
        // Duyurular ve diğer bildirimler bildirim kutusunda durur.
        nav.dispatch(CommonActions.navigate({ name: 'Notifications' }));
    }
  } catch (error) {
    reportError(error, 'handleNotificationAction', { actionType: notificationData?.actionType });
  }
};

// ============================
// iOS BİLDİRİM İZNİ
// ============================
// iOS'ta bildirim için kullanıcıdan izin alınması gerekir. Sistem diyaloğu yalnızca bir kez
// gösterilir; sonraki çağrılar mevcut izin durumunu döner. Android'de izin Onboarding'de
// (POST_NOTIFICATIONS) istenir, burada bir şey yapılmaz.
export const requestNotificationPermissionService = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') return true;
  try {
    const status = await requestPermission(cm);
    const granted =
      status === AuthorizationStatus.AUTHORIZED ||
      status === AuthorizationStatus.PROVISIONAL;
    if (granted) {
      await registerDeviceForRemoteMessages(cm);
      // Uygulama açıkken gelen bildirimleri Notifee gösterdiği için onun iznini de netleştir.
      await notifee.requestPermission();
    }
    return granted;
  } catch (error) {
    reportError(error, 'requestNotificationPermissionService');
    return false;
  }
};

// ============================
// FCM TOKEN SERVICES
// ============================
export const getFcmTokenService = async () => {
  try {
    const token = await getToken(cm);
    return token;
  } catch (error) {
    reportError(error, 'getFcmTokenService');
    return null;
  }
};

export const listenFcmTokenRefreshService = (callback: (token: string) => void) => {
  const unsubscribe = onTokenRefresh(cm, token => {
    callback(token);
  });
  return unsubscribe;
};

// ============================
// FOREGROUND NOTIFICATIONS
// ============================
// Uygulama açıkken sistem bildirimi göstermez; Notifee ile biz göstererek kutuya da ekleriz.
export const listenForegroundNotifications = () => {
  const unsubscribe = onMessage(cm, async remoteMessage => {
    await addStoredNotification(remoteMessage);
    const { title, body } = remoteMessage.notification ?? {};
    if (!title || !body) return;
    try {
      await notifee.displayNotification({
        title,
        body,
        data: remoteMessage.data,
        android: {
          channelId: 'default',
          smallIcon: 'ic_notification_icon',
          pressAction: { id: 'default' },
        },
        ios: {
          sound: 'default',
          foregroundPresentationOptions: {
            banner: true,
            list: true,
            sound: true,
            badge: true,
          },
        },
      });
    } catch (error) {
      reportError(error, 'listenForegroundNotifications');
    }
  });
  return unsubscribe;
};

// ============================
// BACKGROUND / KILLED HANDLERS
// ============================
// Bu işleyiciler React ağacından bağımsız, uygulama başlarken (index.js) kaydedilmelidir; aksi halde
// uygulama kapalıyken gelen bildirimler ve bildirime basma olayları yakalanmaz.
// Arka planda sistem, `notification` yüklü mesajları kendisi gösterir; burada yalnızca kutuya yazılır
// (ikinci kez göstermek yinelenen bildirim üretirdi).
export const registerBackgroundNotificationHandlers = () => {
  setBackgroundMessageHandler(cm, async remoteMessage => {
    await addStoredNotification(remoteMessage);
  });

  notifee.onBackgroundEvent(async ({ type, detail }: Event) => {
    if (type === EventType.PRESS && detail.notification?.data) {
      try {
        await AsyncStorage.setItem(
          PENDING_KEY,
          JSON.stringify(detail.notification.data),
        );
      } catch (error) {
        reportError(error, 'onBackgroundEvent');
      }
    }
  });
};

// ============================
// NOTIFICATION PRESS HANDLERS
// ============================
export const setupNotificationPressHandler = () =>
  notifee.onForegroundEvent(({ type, detail }: Event) => {
    const data = detail.notification?.data;
    if (type === EventType.PRESS && data) {
      handleNotificationAction(data as PushData);
    }
  });

/** Uygulama arka plandayken sistem bildirimine basılınca. */
export const listenNotificationOpened = () =>
  onNotificationOpenedApp(cm, async remoteMessage => {
    if (!remoteMessage) return;
    // Arka planda sistemin gösterdiği bildirim kutuya yazılmamış olabilir; (aynı kimlikse tekrar eklenmez).
    await addStoredNotification(remoteMessage);
    if (remoteMessage.data) handleNotificationAction(remoteMessage.data);
  });

// ============================
// INITIAL & PENDING NOTIFICATIONS
// ============================
/** Uygulama kapalıyken bildirime basılarak açıldıysa o bildirimin eylemini saklar/uygular. */
export const handleInitialNotification = async () => {
  try {
    const remoteMessage = await getInitialNotification(cm);
    if (remoteMessage?.data) {
      await addStoredNotification(remoteMessage);
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(remoteMessage.data));
    }
  } catch (error) {
    reportError(error, 'handleInitialNotification');
  }
};

/** Saklanmış bir bildirim eylemi varsa (ve gezinme hazırsa) uygular. */
export const handlePendingNotificationActions = async () => {
  try {
    const pendingAction = await AsyncStorage.getItem(PENDING_KEY);
    if (!pendingAction || !navigationRef) return;
    const loggedIn =
      navigationRef.isReady() &&
      navigationRef.getRootState()?.routeNames?.includes('Tabs');
    // Giriş yapılmamışsa saklı kalır; giriş sonrası tekrar denenir.
    if (!loggedIn) return;
    await AsyncStorage.removeItem(PENDING_KEY);
    await handleNotificationAction(JSON.parse(pendingAction) as PushData);
  } catch (error) {
    reportError(error, 'handlePendingNotificationActions');
  }
};
