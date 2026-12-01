import * as Sentry from '@sentry/react-native';
import { isAxiosError } from 'axios';
import { showToast } from '@config/toastConfig';

/** Hatanın oluştuğu alan; hata kodunun ortasında görünür (ör. ERR_LISTING_CREATE_NETWORK). */
export type ErrorArea =
  | 'LOCATION'
  | 'LISTING_CREATE'
  | 'LISTING_DELETE'
  | 'LISTING_LIST'
  | 'LISTING_RESOLVE'
  | 'LISTING_REPORT'
  | 'FAVORITE'
  | 'PROFILE_UPDATE'
  | 'PROFILE_PHOTO'
  | 'ACCOUNT_DELETE'
  | 'FEEDBACK'
  | 'AUTH';

/** API'nin hata yanıtı gövdesi. */
export type ApiErrorBody = {
  success?: false;
  error?: string;
  code?: string;
  fields?: string[];
};

/** Firebase SDK hatalarının ortak biçimi (ör. "firestore/permission-denied"). */
export const getFirebaseCode = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null) return undefined;
  const { code } = error as { code?: unknown };
  return typeof code === 'string' ? code : undefined;
};

/** Axios hatasının HTTP durumu; yanıt yoksa ya da axios hatası değilse undefined. */
export const getHttpStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;

/** Axios hatasının API gövdesindeki makine kodu (ör. 'already_reported'). */
export const getApiErrorCode = (error: unknown): string | undefined =>
  isAxiosError<ApiErrorBody>(error) ? error.response?.data?.code : undefined;

/** Kullanıcıya gösterilmeyecek teknik ayrıntıdan kısa, sabit bir hata kodu üretir. */
export const getErrorCode = (error: unknown, area: ErrorArea): string => {
  const status = getHttpStatus(error);
  const firebaseCode = getFirebaseCode(error);
  let reason = 'UNKNOWN';
  if (firebaseCode === 'ECONNABORTED') {
    reason = 'TIMEOUT';
  } else if (isAxiosError(error) && !error.response) {
    reason = 'NETWORK';
  } else if (status) {
    reason = String(status);
  } else if (firebaseCode) {
    // Firebase kodları: "firestore/permission-denied" -> "FIRESTORE_PERMISSION_DENIED"
    reason = firebaseCode.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase();
  }
  return `ERR_${area}_${reason}`;
};

/**
 * Sunucunun kullanıcıya göstermek üzere döndürdüğü mesaj (ör. "Hesabınız askıya alınmıştır",
 * "Bu ilanı daha önce raporladınız"). Yalnızca anlamlı 4xx yanıtlarında; doğrulama (fields) ve
 * oturum hatalarında null döner, onlar genel hata koduyla gösterilir.
 */
export const getUserFacingMessage = (error: unknown): string | null => {
  if (!isAxiosError<ApiErrorBody>(error)) return null;
  const status = error.response?.status;
  const data = error.response?.data;
  if (!status || status < 400 || status >= 500 || status === 401) return null;
  if (data?.fields) return null;
  return typeof data?.error === 'string' && data.error ? data.error : null;
};

/**
 * Hata toast'ı: kullanıcının görmesi gereken sunucu mesajı varsa onu, yoksa
 * "Bir hata meydana geldi: ERR_..." gösterir. Genel hatalar Sentry'ye hata koduyla raporlanır.
 * Yalnızca kullanıcının başlattığı işlemlerde çağırın; arka plan yüklemelerinde sessiz kalın.
 */
export const showErrorToast = (error: unknown, area: ErrorArea) => {
  const message = getUserFacingMessage(error);
  if (message) {
    showToast({ type: 'error', text1: 'Uyarı', text2: message, duration: 'long' });
    return;
  }
  const code = getErrorCode(error, area);
  Sentry.withScope(scope => {
    scope.setTag('error_code', code);
    Sentry.captureException(error);
  });
  showToast({
    type: 'error',
    text1: 'Hata',
    text2: `Bir hata meydana geldi: ${code}`,
    duration: 'long',
  });
};

/** İşlev adı ve ek bağlamla Sentry'ye hata gönderir (kullanıcıya gösterilmez). */
export const reportError = (
  error: unknown,
  fn: string,
  extras?: Record<string, unknown>,
) => {
  Sentry.withScope(scope => {
    scope.setTag('function', fn);
    Object.entries(extras ?? {}).forEach(([key, value]) =>
      scope.setExtra(key, value),
    );
    Sentry.captureException(error);
  });
};

/** Arka plan hatası: kullanıcıya gösterilmez, yalnızca hata koduyla raporlanır. */
export const reportSilently = (error: unknown, area: ErrorArea) => {
  Sentry.withScope(scope => {
    scope.setTag('error_code', getErrorCode(error, area));
    Sentry.captureException(error);
  });
};
