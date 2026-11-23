import { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

const COLORS = {
  RESET: '\x1b[0m',
  BRIGHT: '\x1b[1m',
  BG_GREEN: '\x1b[42m',
  BG_BRIGHT_BLUE: '\x1b[104m',
  BG_BRIGHT_YELLOW: '\x1b[103m',
  BG_BRIGHT_RED: '\x1b[101m',
  BG_BRIGHT_MAGENTA: '\x1b[105m',

  WHITE: '\x1b[37m',
  BLACK: '\x1b[30m',

  BRIGHT_CYAN: '\x1b[96m',
  BRIGHT_RED: '\x1b[91m',
  BRIGHT_GREEN: '\x1b[92m',
  BRIGHT_YELLOW: '\x1b[93m',
};

// Metoda göre badge arkaplan rengi
const getMethodBadgeColor = (method: string) => {
  const m = String(method).toUpperCase();
  switch (m) {
    case 'GET':
      return COLORS.BG_BRIGHT_BLUE;
    case 'POST':
      return COLORS.BG_GREEN;
    case 'PUT':
      return COLORS.BG_BRIGHT_YELLOW;
    case 'DELETE':
      return COLORS.BG_BRIGHT_RED;
    case 'PATCH':
      return COLORS.BG_BRIGHT_MAGENTA;
    default:
      return COLORS.BG_BRIGHT_BLUE;
  }
};

// Status koduna göre renk seçimi (yazı rengi) - Bright versiyonlar
const getStatusColor = (status: number) => {
  if (status >= 200 && status < 300) return COLORS.BRIGHT_GREEN;
  if (status >= 300 && status < 400) return COLORS.BRIGHT_YELLOW;
  return COLORS.BRIGHT_RED;
};

// URL'den endpoint'i çıkart
const getEndpoint = (url: string | undefined): string => {
  if (!url) return '/unknown';
  try {
    const pathMatch = url.match(/^(?:https?:\/\/[^/]+)?([/?#][^?#]*)/);
    return pathMatch ? pathMatch[1] : url;
  } catch {
    return url.split('?')[0];
  }
};

/**
 * HTTP isteklerini basit şekilde loglar
 */
export const logHttpRequest = (config: AxiosRequestConfig) => {
  const method = String(config.method).toUpperCase();
  const endpoint = getEndpoint(config.url);
  const badgeColor = getMethodBadgeColor(method);

  // Başlık: [POST: /endpoint] veya [GET: /endpoint]
  const header = `${badgeColor}${COLORS.WHITE}${COLORS.BRIGHT} ${method} ${COLORS.RESET} - ${COLORS.BRIGHT_CYAN}${endpoint}${COLORS.RESET}`;

  console.groupCollapsed(header);

  // Body (POST, PUT, DELETE için) veya Params (GET için)
  if (config.data) {
    const isFormData = config.data instanceof FormData;
    const label = method === 'GET' ? 'Parameters' : 'Body';

    console.group(`${label}:`);
    try {
      if (isFormData) {
        console.log('FormData - File upload');
      } else if (typeof config.data === 'string') {
        const parsed = JSON.parse(config.data);
        console.log(parsed);
      } else if (typeof config.data === 'object') {
        console.log(config.data);
      }
    } catch (error) {
      console.log(config.data);
    }
    console.groupEnd();
  } else if (config.params && Object.keys(config.params).length > 0) {
    // GET isteğinde params var ise JSON olarak göster
    console.group('Parameters:');
    console.log(config.params);
    console.groupEnd();
  }

  console.groupEnd();
};

/**
 * HTTP yanıtını basit şekilde loglar
 */
export const logHttpResponse = (response: AxiosResponse) => {
  const method = String(response.config.method).toUpperCase();
  const endpoint = getEndpoint(response.config.url);
  const status = response.status;
  const badgeColor = getMethodBadgeColor(method);
  const statusColor = getStatusColor(status);

  // Başlık: [POST: 200] - /endpoint
  const header = `${badgeColor}${COLORS.WHITE}${COLORS.BRIGHT} ${method} ${COLORS.RESET} ${statusColor}${status}${COLORS.RESET} - ${COLORS.BRIGHT_CYAN}${endpoint}${COLORS.RESET}`;

  console.groupCollapsed(header);

  // Response Data
  if (response.data && Object.keys(response.data).length > 0) {
    console.group('Response:');
    try {
      if (typeof response.data === 'string') {
        const parsed = JSON.parse(response.data);
        console.log(parsed);
      } else {
        console.log(response.data);
      }
    } catch (error) {
      console.log(response.data);
    }
    console.groupEnd();
  }

  console.groupEnd();
};

/**
 * HTTP hatasını basit şekilde loglar
 */
export const logHttpError = (error: AxiosError) => {
  const method = error.config?.method?.toUpperCase() || 'UNKNOWN';
  const endpoint = getEndpoint(error.config?.url);
  const status = error.response?.status || 'ERROR';
  const badgeColor = getMethodBadgeColor(method);

  // Başlık: [POST: 400] - /endpoint
  const header = `${badgeColor}${COLORS.WHITE}${COLORS.BRIGHT} ${method} ${COLORS.RESET} ${COLORS.BRIGHT_RED}${status}${COLORS.RESET} - ${COLORS.BRIGHT_CYAN}${endpoint}${COLORS.RESET}`;

  console.groupCollapsed(header);

  if (error.response?.data) {
    console.group('Response:');
    try {
      console.log(error.response.data);
    } catch (parseError) {
      console.log(error.response.data);
    }
    console.groupEnd();
  } else if (error.message) {
    console.log(`${COLORS.BRIGHT_RED}Error: ${error.message}${COLORS.RESET}`);
  }

  console.groupEnd();
};

export default {
  logHttpRequest,
  logHttpResponse,
  logHttpError,
};
