import DeviceInfo from 'react-native-device-info';
import { app } from '@services/firebase';

/**
 * Test (dev) sürümü mü? Test uygulaması ayrı bir paket kimliği kullanır (`...peticim.dev`);
 * bu yüzden hem Android'de hem iOS'ta paket kimliğinden güvenilir biçimde anlaşılır.
 */
export const IS_TEST_ENVIRONMENT = (() => {
  try {
    return DeviceInfo.getBundleId().endsWith('.dev');
  } catch {
    return false;
  }
})();

/** Bağlı Firebase projesi (ör. "peticimtest"); okunamazsa boş. */
export const getFirebaseProjectId = (): string => {
  try {
    return app.options.projectId ?? '';
  } catch {
    return '';
  }
};
