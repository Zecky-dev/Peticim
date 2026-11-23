import '@config/sentry';
import React, { useRef } from 'react';
import { StatusBar } from 'react-native';
import Toast from 'react-native-toast-message';
import {
  NavigationContainer,
  NavigationContainerRef,
  ParamListBase,
} from '@react-navigation/native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import * as Sentry from '@sentry/react-native';
import { toastConfig } from '@config/toastConfig';
import ErrorBoundary from './app/ErrorBoundary';
import { queryClient } from '@api/queryClient';
import { configureHttpLogger } from '@api/logger/httpLoggerConfig';
import LoadingProvider from '@context/LoadingContext';
import AuthProvider from '@context/AuthContext';
import { VersionCheckProvider } from '@context/VersionCheckContext';
import { useAppBootstrap } from './app/useAppBootstrap';
import RootNavigator from '@navigation';

configureHttpLogger({ enabled: __DEV__ });

const App = () => {
  const navigationRef = useRef<NavigationContainerRef<ParamListBase>>(null);
  const insets = useSafeAreaInsets();
  const onNavigationReady = useAppBootstrap(navigationRef);

  return (
    <>
      <NavigationContainer ref={navigationRef} onReady={onNavigationReady}>
        <QueryClientProvider client={queryClient}>
          <LoadingProvider>
            <AuthProvider>
              <VersionCheckProvider>
                <RootNavigator />
              </VersionCheckProvider>
            </AuthProvider>
          </LoadingProvider>
        </QueryClientProvider>
      </NavigationContainer>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <Toast config={toastConfig} topOffset={insets.top + 8} />
    </>
  );
};

const AppRoot = () => (
  <SafeAreaProvider>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </SafeAreaProvider>
);

export default Sentry.wrap(AppRoot);
