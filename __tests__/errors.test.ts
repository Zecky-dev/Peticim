jest.mock('@sentry/react-native', () => ({
  withScope: (cb: (scope: { setTag: jest.Mock; setExtra: jest.Mock }) => void) =>
    cb({ setTag: jest.fn(), setExtra: jest.fn() }),
  captureException: jest.fn(),
}));
const mockShowToast = jest.fn();
jest.mock('@config/toastConfig', () => ({
  showToast: (p: unknown) => mockShowToast(p),
}));

import {
  getErrorCode,
  getUserFacingMessage,
  showErrorToast,
} from '../src/utils/errors';

const axiosErr = (status?: number, data?: unknown, code?: string) => ({
  isAxiosError: true,
  code,
  response: status ? { status, data } : undefined,
});

beforeEach(() => mockShowToast.mockClear());

test('hata kodu: ağ, zaman aşımı, HTTP durumu, Firebase kodu, bilinmeyen', () => {
  expect(getErrorCode(axiosErr(), 'LOCATION')).toBe('ERR_LOCATION_NETWORK');
  expect(getErrorCode(axiosErr(undefined, undefined, 'ECONNABORTED'), 'LISTING_CREATE')).toBe('ERR_LISTING_CREATE_TIMEOUT');
  expect(getErrorCode(axiosErr(502, {}), 'LOCATION')).toBe('ERR_LOCATION_502');
  expect(getErrorCode({ code: 'firestore/permission-denied' }, 'FAVORITE')).toBe('ERR_FAVORITE_FIRESTORE_PERMISSION_DENIED');
  expect(getErrorCode(new Error('x'), 'AUTH')).toBe('ERR_AUTH_UNKNOWN');
});

test('kullanıcıya gösterilecek mesaj yalnızca anlamlı 4xx yanıtlarında', () => {
  expect(getUserFacingMessage(axiosErr(403, { success: false, error: 'Hesabınız askıya alınmıştır' }))).toBe('Hesabınız askıya alınmıştır');
  expect(getUserFacingMessage(axiosErr(429, { error: 'Çok fazla işlem' }))).toBe('Çok fazla işlem');
  expect(getUserFacingMessage(axiosErr(400, { error: 'Geçersiz istek', fields: ['title'] }))).toBeNull();
  expect(getUserFacingMessage(axiosErr(401, { error: 'Yetkisiz erişim' }))).toBeNull();
  expect(getUserFacingMessage(axiosErr(500, { error: 'Sunucu hatası' }))).toBeNull();
  expect(getUserFacingMessage(axiosErr())).toBeNull();
});

test('toast: sunucu mesajı varsa o, yoksa "Bir hata meydana geldi: ERR_..."', () => {
  showErrorToast(axiosErr(403, { error: 'Hesabınız askıya alınmıştır' }), 'LISTING_CREATE');
  expect(mockShowToast.mock.calls[0][0].text2).toBe('Hesabınız askıya alınmıştır');

  showErrorToast(axiosErr(), 'LOCATION');
  expect(mockShowToast.mock.calls[1][0].text2).toBe('Bir hata meydana geldi: ERR_LOCATION_NETWORK');
});
