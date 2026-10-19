import axios from 'axios';
import { API_URL } from '@env';
import * as Sentry from '@sentry/react-native';
import {
  logHttpRequest,
  logHttpResponse,
  logHttpError,
} from '@utils/httpLogger';
import { isHttpLoggerEnabled } from '@utils/httpLoggerConfig';

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  config => {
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

    Sentry.captureException(error);
    return Promise.reject(error);
  },
);

export default axiosClient;
