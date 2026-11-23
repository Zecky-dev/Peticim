import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnBoarding } from '@screens';
import { useAuth } from '@context/AuthContext';
import { handlePendingNotificationActions } from '@services/notificationService';
import colors from '@utils/colors';
import AppStack from './AppStack';
import AuthStack from './AuthStack';
import UpdateModal from './components/UpdateModal';
import { useStartupGate } from './hooks/useStartupGate';

const Stack = createNativeStackNavigator();

/** Açılış sırası: güncelleme > yükleniyor > tanıtım > giriş ekranları > ana uygulama. */
const RootNavigator = () => {
  const { user, initializing } = useAuth();
  const gate = useStartupGate();

  // Bildirimden gelinip oturum açılmamışsa bekleyen yönlendirme, giriş yapılınca uygulanır.
  useEffect(() => {
    if (user) handlePendingNotificationActions();
  }, [user]);

  if (gate.showUpdate && gate.latestVersion) {
    return (
      <UpdateModal
        isRequired={gate.isUpdateRequired}
        currentVersion={gate.currentVersion}
        latestVersion={gate.latestVersion}
        onDismiss={gate.dismissOptionalUpdate}
      />
    );
  }

  if (initializing || gate.onboardingCompleted === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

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

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
});

export default RootNavigator;
