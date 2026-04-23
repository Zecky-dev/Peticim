import axios from 'axios';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {
  ANDROID_EMULATOR_DEV_URL,
  IOS_EMULATOR_DEV_URL,
  ANDROID_PHYSICAL_DEV_URL,
  API_URL,
} from '@env';
import * as Sentry from '@sentry/react-native';
import { logHttpRequest, logHttpResponse, logHttpError } from '@utils/httpLogger';
import { isHttpLoggerEnabled } from '@utils/httpLoggerConfig';

export const getBaseURL = () => {
  const OS = Platform.OS;
  const isEmulator = DeviceInfo.isEmulatorSync();
  const IS_DEV = __DEV__;

  if (IS_DEV) {
    if (OS === 'android') {
      return isEmulator ? ANDROID_EMULATOR_DEV_URL : ANDROID_PHYSICAL_DEV_URL;
    } else {
      return IOS_EMULATOR_DEV_URL;
    }
  } else {
    return API_URL;
  }
};

const axiosClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- REQUEST INTERCEPTOR ---
axiosClient.interceptors.request.use(
  config => {
    // Detaylı HTTP request loglaması
    if (isHttpLoggerEnabled()) {
      logHttpRequest(config);
    }

    return config;
  },
  error => Promise.reject(error),
);

// --- RESPONSE INTERCEPTOR ---
axiosClient.interceptors.response.use(
  response => {
    // Detaylı HTTP response loglaması
    if (isHttpLoggerEnabled()) {
      logHttpResponse(response);
    }

    return response;
  },
  error => {
    // Detaylı HTTP error loglaması
    if (isHttpLoggerEnabled()) {
      logHttpError(error);
    }

    Sentry.captureException(error);
    return Promise.reject(error);
  },
);

export default axiosClient;
