import axios, { isAxiosError } from 'axios';
import { API_URL } from '@env';
import * as Sentry from '@sentry/react-native';
import {
  logHttpRequest,
  logHttpResponse,
  logHttpError,
} from '@api/logger/httpLogger';
import { isHttpLoggerEnabled } from '@api/logger/httpLoggerConfig';
import { getValidToken } from '@api/token';

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  async config => {
    // API'nin tüm uçları Firebase ID token ister; çağıran açıkça vermediyse otomatik eklenir.
    if (!config.headers.Authorization) {
      const token = await getValidToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    if (isHttpLoggerEnabled()) {
      logHttpRequest(config);
    }

    return config;
  },
  error => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  response => {
    if (isHttpLoggerEnabled()) {
      logHttpResponse(response);
    }

    return response;
  },
  error => {
    if (isHttpLoggerEnabled()) {
      logHttpError(error);
    }

    // 4xx kullanıcı/istemci kaynaklıdır (doğrulama, yetki, hız sınırı); yalnızca sunucu ve ağ hataları raporlanır.
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (!status || status >= 500) Sentry.captureException(error);
    return Promise.reject(error);
  },
);

export default axiosClient;
