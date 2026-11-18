import {
  createUserWithEmailAndPassword,
  FirebaseAuthTypes,
  AppleAuthProvider,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
} from '@react-native-firebase/auth';
import { auth, db } from './firebase';
import {
  doc,
  setDoc,
  serverTimestamp,
  updateDoc,
  getDoc,
} from '@react-native-firebase/firestore';
import { showToast } from '@config/toastConfig';
import { getFcmTokenService } from './notificationService';
import {
  GoogleSignin,
  isSuccessResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import * as Sentry from '@sentry/react-native';

const saveUserDataToFirebase = async (
  uid: string,
  email: string,
  otherData: any,
) => {
  try {
    await setDoc(doc(db, 'Users', uid), {
      email,
      ...otherData,
      privacyPolicyAcceptedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  } catch (error: any) {
    Sentry.withScope(scope => {
      scope.setTag('function', 'saveUserDataToFirebase');
      scope.setExtra('uid', uid);
      scope.setExtra('email', email);
      Sentry.captureException(error);
    });
    throw error;
  }
};

const updateUserProfile = async (user: any, otherData: any) => {
  try {
    await updateProfile(user, {
      displayName: `${otherData.name} ${otherData.surname}`,
      photoURL: otherData.profilePicture || null,
    });
  } catch (error: any) {
    Sentry.withScope(scope => {
      scope.setTag('function', 'updateUserProfile');
      scope.setExtra('uid', user.uid);
      Sentry.captureException(error);
    });
    throw error;
  }
};

export const signUpUser = async (
  email: string,
  password: string,
  otherData: any,
) => {
  try {
    const user = (await createUserWithEmailAndPassword(auth, email, password))
      .user;
    if (user) {
      await saveUserDataToFirebase(user.uid, email, otherData);
      await updateUserProfile(user, otherData);
      await sendEmailVerification(user);
    }
  } catch (error: any) {
    Sentry.withScope(scope => {
      scope.setTag('function', 'signUpUser');
      scope.setExtra('email', email);
      Sentry.captureException(error);
    });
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
    getFcmTokenService().then(async token => {
      updateFCMToken(user, token);
    });
    return true;
  } catch (error: any) {
    Sentry.withScope(scope => {
      scope.setTag('function', 'signInUser');
      scope.setExtra('email', email);
      Sentry.captureException(error);
    });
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
  } catch (error: any) {
    Sentry.withScope(scope => {
      scope.setTag('function', 'resetPassword');
      scope.setExtra('email', email);
      Sentry.captureException(error);
    });

    let message = 'Şifre sıfırlama e-postası gönderilemedi.';
    if (error.code === 'auth/user-not-found')
      message = 'Bu e-posta adresine kayıtlı kullanıcı bulunamadı.';

    showToast({ type: 'error', text1: 'Hata', text2: message });
    throw error;
  }
};

export const updateFCMToken = async (
  user: FirebaseAuthTypes.User | null,
  token: string | null,
) => {
  if (token && user) {
    try {
      await updateDoc(doc(db, 'Users', user.uid), { fcmToken: token });
    } catch (error: any) {
      Sentry.withScope(scope => {
        scope.setTag('function', 'updateFCMToken');
        scope.setExtra('uid', user.uid);
        Sentry.captureException(error);
      });
      console.error('UPDATE_FCM_TOKEN_ERROR', error);
    }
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
    const user = (await auth.signInWithCredential(credential)).user;
    const userDocRef = doc(db, 'Users', user.uid);
    const userDocSnap = await getDoc(userDocRef);
    const [name, surname] = user.displayName?.split(' ') ?? ['', ''];
    const baseFirebaseUserData = {
      name,
      surname,
      isBanned: false,
      email: user.email,
      profilePicture: { url: user.photoURL },
    };
    const fcmToken = await getFcmTokenService();

    if (!userDocSnap.exists()) {
      await setDoc(userDocRef, {
        ...baseFirebaseUserData,
        createdAt: serverTimestamp(),
        role: 'user',
        fcmToken,
        privacyPolicyAccepted: true,
        privacyPolicyAcceptedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        userDocRef,
        { ...baseFirebaseUserData, lastLoginAt: serverTimestamp(), fcmToken },
        { merge: true },
      );
    }
  } catch (error: any) {
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.IN_PROGRESS:
        case statusCodes.SIGN_IN_CANCELLED:
          break;
        default:
          console.error('GOOGLE_SIGN_IN_ERROR:', error.code, error.message);
          Sentry.captureException(error);
          showToast({
            type: 'error',
            text1: 'Google ile giriş yapılamadı',
            text2: `${error.code}: ${error.message}`,
          });
      }
    } else {
      Sentry.withScope(scope => {
        scope.setTag('function', 'googleSignIn');
        Sentry.captureException(error);
      });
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
    const user = (await auth.signInWithCredential(credential)).user;
    const userDocRef = doc(db, 'Users', user.uid);
    const userDocSnap = await getDoc(userDocRef);
    const fcmToken = await getFcmTokenService();

    if (!userDocSnap.exists()) {
      // Apple adı ve soyadı yalnızca ilk girişte verir.
      await setDoc(userDocRef, {
        name: fullName?.givenName ?? '',
        surname: fullName?.familyName ?? '',
        email: user.email,
        isBanned: false,
        createdAt: serverTimestamp(),
        role: 'user',
        fcmToken,
        privacyPolicyAccepted: true,
        privacyPolicyAcceptedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        userDocRef,
        { lastLoginAt: serverTimestamp(), fcmToken },
        { merge: true },
      );
    }
  } catch (error: any) {
    if (error?.code === appleAuth.Error.CANCELED) return;
    Sentry.withScope(scope => {
      scope.setTag('function', 'appleSignIn');
      Sentry.captureException(error);
    });
    console.error('APPLE_SIGN_IN_ERROR:', error?.code, error?.message);
    showToast({
      type: 'error',
      text1: 'Apple ile giriş yapılamadı',
      text2: 'Lütfen tekrar deneyin.',
    });
  }
};
