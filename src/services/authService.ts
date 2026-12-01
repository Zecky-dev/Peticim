import {
  createUserWithEmailAndPassword,
  FirebaseAuthTypes,
  AppleAuthProvider,
  GoogleAuthProvider,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
} from '@react-native-firebase/auth';
import { auth } from './firebase';
import { showToast } from '@config/toastConfig';
import {
  clearFcmTokenRemote,
  deleteAccountRemote,
  ensureProfileRemote,
  setFcmTokenRemote,
} from '@api/users';
import { getFcmTokenService } from './notificationService';
import {
  GoogleSignin,
  isSuccessResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import {
  getFirebaseCode,
  getHttpStatus,
  reportError,
  reportSilently,
} from '@utils/errors';

/** Şu an oturum açmış Firebase kullanıcısı (yoksa null). */
export const getCurrentUser = () => auth.currentUser;

export const signUpUser = async (
  email: string,
  password: string,
  otherData: { name: string; surname: string },
) => {
  try {
    const user = (await createUserWithEmailAndPassword(auth, email, password))
      .user;
    try {
      // Profili sunucu oluşturur (rol, yasak durumu ve e-posta istemciden alınmaz).
      await ensureProfileRemote({
        name: otherData.name,
        surname: otherData.surname,
        privacyPolicyAccepted: true,
      });
      await sendEmailVerification(user);
    } catch (profileError) {
      // Profilsiz yetim hesap kalmasın: kullanıcı aynı e-postayla yeniden kayıt olabilsin.
      try {
        await user.delete();
      } catch {}
      throw profileError;
    }
  } catch (error) {
    reportError(error, 'signUpUser');
    throw error;
  }
};

export const signInUser = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;

    if (!user.emailVerified) {
      showToast({
        type: 'error',
        text1: 'Hata',
        text2: 'E-posta adresi onaylanmamış.',
      });
      return false;
    }
    // Token güncellemesi girişi bekletmez; hata olursa updateFCMToken kendi içinde raporlar.
    getFcmTokenService()
      .then(token => ensureProfileRemote({ fcmToken: token }))
      .catch(() => {});
    return true;
  } catch (error) {
    reportError(error, 'signInUser', { email });
    throw error;
  }
};

export const resetPassword = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email);
    showToast({
      type: 'success',
      text1: 'Başarılı',
      text2: 'Şifre sıfırlama e-postası gönderildi.',
    });
  } catch (error) {
    reportError(error, 'resetPassword', { email });

    let message = 'Şifre sıfırlama e-postası gönderilemedi.';
    if (getFirebaseCode(error) === 'auth/user-not-found')
      message = 'Bu e-posta adresine kayıtlı kullanıcı bulunamadı.';

    showToast({ type: 'error', text1: 'Hata', text2: message });
    throw error;
  }
};

export const updateFCMToken = async (
  user: FirebaseAuthTypes.User | null,
  token: string | null,
) => {
  if (!token || !user) return;
  try {
    await setFcmTokenRemote(token);
  } catch (error) {
    // Profil henüz yoksa (404) ya da çevrimdışıysa sessizce geçilir; sonraki girişte yenilenir.
    if (getHttpStatus(error) === 404) return;
    reportError(error, 'updateFCMToken');
  }
};

/** Çıkışı bu süreden fazla bekletmemek için token temizliği zaman aşımına uğratılır. */
const RELEASE_TOKEN_TIMEOUT_MS = 4000;

/**
 * Çıkıştan ÖNCE çağrılır (yetki çıkıştan sonra kalmaz): bu cihazın bildirim token'ını hesaptan ayırır.
 * Yapılmazsa çıkış yapan kullanıcının bildirimleri cihazı sonradan kullananlara gider.
 * Hata ya da zaman aşımı çıkışı engellemez; sunucu da sonraki girişte aynı token'ı eski hesaplardan siler.
 */
export const releaseFcmToken = async () => {
  try {
    const token = await getFcmTokenService();
    if (!token) return;
    await Promise.race([
      clearFcmTokenRemote(token),
      new Promise<void>(resolve => setTimeout(resolve, RELEASE_TOKEN_TIMEOUT_MS)),
    ]);
  } catch (error) {
    reportSilently(error, 'AUTH');
  }
};

/**
 * @param onAccountSelected Google penceresi kapanıp hesap seçildikten sonra çağrılır;
 * yükleniyor göstergesi bu noktadan önce açılmamalı (iOS iki sunumu aynı anda açamaz).
 */
export const googleSignIn = async (onAccountSelected?: () => void) => {
  try {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return;
    onAccountSelected?.();

    const { idToken } = response.data;
    const credential = GoogleAuthProvider.credential(idToken);
    await auth.signInWithCredential(credential);
    // Profil yoksa sunucu oluşturur (ad, e-posta ve fotoğraf Google token'ından); varsa yalnızca
    // giriş zamanı ve token güncellenir (kullanıcının düzenlediği ad/fotoğraf ezilmez).
    await ensureProfileRemote({
      privacyPolicyAccepted: true,
      fcmToken: await getFcmTokenService(),
    });
  } catch (error) {
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.IN_PROGRESS:
        case statusCodes.SIGN_IN_CANCELLED:
          break;
        default:
          reportError(error, 'googleSignIn');
          showToast({
            type: 'error',
            text1: 'Google ile giriş yapılamadı',
            text2: 'Lütfen tekrar deneyin.',
          });
      }
    } else {
      reportError(error, 'googleSignIn');
      throw error;
    }
  }
};

/** Apple ile giriş bu cihazda kullanılabilir mi (iOS 13+). */
export const isAppleSignInSupported = () => appleAuth.isSupported;

/**
 * @param onAccountSelected Apple penceresi kapanıp kimlik doğrulandıktan sonra çağrılır;
 * yükleniyor göstergesi bu noktadan önce açılmamalı (iOS iki sunumu aynı anda açamaz).
 */
export const appleSignIn = async (onAccountSelected?: () => void) => {
  try {
    // nonce kütüphane tarafından üretilir; Firebase doğrulaması için aynısı geri gönderilir.
    const response = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
    });
    const { identityToken, nonce, fullName } = response;
    if (!identityToken) {
      throw new Error('Apple kimlik belirteci alınamadı.');
    }
    onAccountSelected?.();

    const credential = AppleAuthProvider.credential(identityToken, nonce);
    await auth.signInWithCredential(credential);
    // Apple adı ve soyadı yalnızca ilk girişte verir; profil varsa sunucu bunları yok sayar.
    await ensureProfileRemote({
      name: fullName?.givenName ?? undefined,
      surname: fullName?.familyName ?? undefined,
      privacyPolicyAccepted: true,
      fcmToken: await getFcmTokenService(),
    });
  } catch (error) {
    if (getFirebaseCode(error) === appleAuth.Error.CANCELED) return;
    reportError(error, 'appleSignIn');
    showToast({
      type: 'error',
      text1: 'Apple ile giriş yapılamadı',
      text2: 'Lütfen tekrar deneyin.',
    });
  }
};

export type SignInProvider = 'password' | 'google' | 'apple';

/** Mevcut oturumun giriş yöntemi (hesap silmeden önce doğru yeniden doğrulamayı seçmek için). */
export const getSignInProvider = (): SignInProvider | null => {
  const ids = auth.currentUser?.providerData.map(p => p.providerId) ?? [];
  if (ids.includes('apple.com')) return 'apple';
  if (ids.includes('google.com')) return 'google';
  if (ids.includes('password')) return 'password';
  return null;
};

/**
 * Hesap silmeden önce kimliği yeniden doğrular (sunucu son 5 dakikada girilmiş oturum ister).
 * Şifreli hesapta `password` gerekir; Google/Apple için ilgili pencere yeniden açılır.
 * Apple için hesap bağlantısını iptal etmekte kullanılacak `authorizationCode` döner.
 */
export const reauthenticateForDeletion = async (
  password?: string,
): Promise<{ appleAuthorizationCode?: string }> => {
  const user = auth.currentUser;
  const provider = getSignInProvider();
  if (!user || !provider) throw new Error('Oturum bulunamadı.');

  let appleAuthorizationCode: string | undefined;

  if (provider === 'password') {
    if (!user.email || !password) throw new Error('Şifre gerekli.');
    await reauthenticateWithCredential(
      user,
      EmailAuthProvider.credential(user.email, password),
    );
  } else if (provider === 'google') {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) throw cancelled();
    await reauthenticateWithCredential(
      user,
      GoogleAuthProvider.credential(response.data.idToken),
    );
  } else {
    const response = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.EMAIL],
    });
    const { identityToken, nonce, authorizationCode } = response;
    if (!identityToken) throw new Error('Apple kimlik belirteci alınamadı.');
    await reauthenticateWithCredential(
      user,
      AppleAuthProvider.credential(identityToken, nonce),
    );
    appleAuthorizationCode = authorizationCode ?? undefined;
  }

  // Yeni auth_time'lı token: sunucu "yakın zamanda doğrulandı" kontrolünü bununla yapar.
  await user.getIdToken(true);
  return { appleAuthorizationCode };
};

/** Kullanıcı Google/Apple penceresini kapattı: hata olarak gösterilmez. */
const cancelled = () =>
  Object.assign(new Error('cancelled'), { code: 'auth/cancelled' });
export const isCancelledError = (error: unknown) =>
  getFirebaseCode(error) === 'auth/cancelled' ||
  getFirebaseCode(error) === statusCodes.SIGN_IN_CANCELLED ||
  getFirebaseCode(error) === appleAuth.Error.CANCELED;

/**
 * Hesabı kalıcı olarak siler. Önce (Apple ise) Apple bağlantısı iptal edilir, sonra sunucu tüm veriyi ve
 * Firebase hesabını siler. Çağıran, başarıdan sonra yerel oturumu kapatmalıdır.
 */
export const deleteAccountWithServer = async (appleAuthorizationCode?: string) => {
  if (appleAuthorizationCode) {
    // App Store gereği: Apple ile açılmış hesap silinirken Apple belirteci iptal edilir. En iyi çaba.
    await auth.revokeToken(appleAuthorizationCode).catch(e => reportSilently(e, 'ACCOUNT_DELETE'));
  }
  await deleteAccountRemote();
};
