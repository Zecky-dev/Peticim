import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnBoarding } from '@screens';
import { useAuth } from '@context/AuthContext';
import { handlePendingNotificationActions } from '@services/notificationService';
import AnimatedSplash from '../app/AnimatedSplash';
import AppStack from './AppStack';
import AuthStack from './AuthStack';
import UpdateModal from './components/UpdateModal';
import { useStartupGate } from './hooks/useStartupGate';

const Stack = createNativeStackNavigator();

/** Açılış sırası: güncelleme > yükleniyor > tanıtım > giriş ekranları > ana uygulama. */
const RootNavigator = () => {
  const { user, initializing } = useAuth();
  const gate = useStartupGate();
  const [splashDone, setSplashDone] = useState(false);

  // Bildirimden gelinip oturum açılmamışsa bekleyen yönlendirme, giriş yapılınca uygulanır.
  useEffect(() => {
    if (user) handlePendingNotificationActions();
  }, [user]);

  const showUpdate = gate.showUpdate && !!gate.latestVersion;
  const loading = initializing || gate.onboardingCompleted === null;

  const renderContent = () => {
    if (showUpdate) {
      return (
        <UpdateModal
          isRequired={gate.isUpdateRequired}
          currentVersion={gate.currentVersion}
          latestVersion={gate.latestVersion as string}
          onDismiss={gate.dismissOptionalUpdate}
        />
      );
    }
    // Yüklenirken içerik yok; açılış animasyonu (AnimatedSplash) ekranı kaplar.
    if (loading) return null;
    if (!gate.onboardingCompleted) {
      return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="OnBoarding">
            {() => <OnBoarding onComplete={gate.completeOnboarding} />}
          </Stack.Screen>
        </Stack.Navigator>
      );
    }
    return user ? <AppStack /> : <AuthStack />;
  };

  return (
    <>
      {renderContent()}
      {!splashDone && (
        <AnimatedSplash
          ready={showUpdate || !loading}
          onFinish={() => setSplashDone(true)}
        />
      )}
    </>
  );
};

export default RootNavigator;
