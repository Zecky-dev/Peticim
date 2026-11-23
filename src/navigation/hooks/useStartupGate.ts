import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useVersionCheckContext } from '@context/VersionCheckContext';

const ONBOARDING_KEY = 'onboarding_completed';
const DISMISSED_VERSION_KEY = 'dismissed_optional_version';

/**
 * Oturum ekranlarından önce gösterilecek kapılar: zorunlu/isteğe bağlı sürüm güncellemesi ve
 * ilk açılış tanıtımı (onboarding). Seçimler cihazda saklanır.
 */
export const useStartupGate = () => {
  const { isUpdateRequired, isUpdateAvailable, currentVersion, latestVersion } =
    useVersionCheckContext();
  // null: henüz okunmadı
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(
    null,
  );
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [onboarding, dismissed] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_KEY),
          AsyncStorage.getItem(DISMISSED_VERSION_KEY),
        ]);
        setOnboardingCompleted(onboarding === 'true');
        setDismissedVersion(dismissed);
      } catch {
        setOnboardingCompleted(false);
      }
    })();
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => {});
    setOnboardingCompleted(true);
  }, []);

  // Aynı isteğe bağlı güncelleme tekrar tekrar gösterilmesin diye sürüm saklanır.
  const dismissOptionalUpdate = useCallback(async () => {
    if (!latestVersion) return;
    await AsyncStorage.setItem(DISMISSED_VERSION_KEY, latestVersion).catch(
      () => {},
    );
    setDismissedVersion(latestVersion);
  }, [latestVersion]);

  const showUpdate =
    !!latestVersion &&
    (isUpdateRequired ||
      (isUpdateAvailable && dismissedVersion !== latestVersion));

  return {
    showUpdate,
    isUpdateRequired,
    currentVersion,
    latestVersion,
    dismissOptionalUpdate,
    onboardingCompleted,
    completeOnboarding,
  };
};
