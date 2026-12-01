import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FirebaseAuthTypes,
  onAuthStateChanged,
  signOut,
} from '@react-native-firebase/auth';
import { Alert } from 'react-native';
import { doc, getDoc } from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth, db } from '@services/firebase';
import {
  appleSignIn,
  deleteAccountWithServer,
  isCancelledError,
  reauthenticateForDeletion,
  googleSignIn,
  releaseFcmToken,
  resetPassword,
  signInUser,
  signUpUser,
} from '@services/authService';
import { subscribeToUser } from '@services/userService';
import { showToast } from '@config/toastConfig';
import { getFirebaseCode, reportError, showErrorToast } from '@utils/errors';
import type { User } from 'types/user';
import { useLoading } from './LoadingContext';

type RegisterData = { name: string; surname: string };

interface AuthContextType {
  user: FirebaseAuthTypes.User | null;
  userDetails: User | null;
  /** Kullanıcı dokümanını yeniden okur (`uid` verilmezse mevcut oturumun). */
  refreshUserDetails: (uid?: string) => Promise<void>;
  /** İlk oturum bilgisi gelene kadar true. */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    otherData: RegisterData,
  ) => Promise<void>;
  logout: () => Promise<void>;
  /** Kimliği yeniden doğrulayıp hesabı kalıcı siler. Başarılıysa true (oturum kapanır). */
  deleteAccount: (password?: string) => Promise<boolean>;
  passwordReset: (email: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  appleLogin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [userDetails, setUserDetails] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const { showLoading, hideLoading } = useLoading();

  /** Yasaklı hesabın oturumunu kapatır ve nedenini gösterir (ana ekrana hiç geçilmez). */
  const signOutBanned = useCallback(async (reason?: string | null) => {
    await GoogleSignin.signOut().catch(() => {});
    await signOut(auth).catch(() => {});
    setUser(null);
    setUserDetails(null);
    Alert.alert(
      'Hesabınız askıya alındı',
      reason
        ? `Neden: ${reason}`
        : 'Hesabınız yönetici tarafından askıya alınmıştır.',
    );
  }, []);

  // Oturum açan her hesap, uygulamaya alınmadan ÖNCE yasak durumuna bakılır. Aynı kullanıcı için tek okuma yapılır:
  // hem oturum dinleyicisi hem giriş işlemi bu sonucu bekler (yasaklı kullanıcı ana ekranı bir an bile görmez).
  const accountCheck = useRef<{
    uid: string;
    result: Promise<{ banned: boolean; details?: User }>;
  } | null>(null);
  const checkAccount = useCallback(
    (uid: string) => {
      if (accountCheck.current?.uid === uid) return accountCheck.current.result;
      const read = getDoc(doc(db, 'Users', uid)).then(async snap => {
        const details = snap.exists()
          ? ({ ...(snap.data() as User), id: snap.id } as User)
          : undefined;
        if (details?.isBanned) {
          await signOutBanned(details.banReason);
          return { banned: true };
        }
        return { banned: false, details };
      });
      // Ağ yoksa girişi sonsuza dek bekletme: doğrulanamazsa içeri alınır, canlı dinleyici sonradan yakalar.
      const timeout = new Promise<{ banned: boolean }>(resolve =>
        setTimeout(() => resolve({ banned: false }), 8000),
      );
      const result = Promise.race([read, timeout]).catch(error => {
        reportError(error, 'checkAccount');
        return { banned: false };
      }) as Promise<{ banned: boolean; details?: User }>;
      accountCheck.current = { uid, result };
      return result;
    },
    [signOutBanned],
  );

  // E-postası doğrulanmamış hesaplar oturum açmış sayılmaz; yasaklı hesaplar da.
  useEffect(
    () =>
      onAuthStateChanged(auth, firebaseUser => {
        if (!firebaseUser?.emailVerified) {
          accountCheck.current = null;
          setUser(null);
          setUserDetails(null);
          setInitializing(false);
          return;
        }
        checkAccount(firebaseUser.uid)
          .then(({ banned, details }) => {
            // Bu arada çıkış yapıldıysa ya da başka hesaba geçildiyse eski sonucu uygulama.
            if (banned || auth.currentUser?.uid !== firebaseUser.uid) return;
            setUser(firebaseUser);
            if (details) setUserDetails(details);
          })
          .finally(() => setInitializing(false));
      }),
    [checkAccount],
  );

  // Kullanıcı dokümanını (rol, profil, favoriler) okur; uid değişince otomatik çağrılır.
  const refreshUserDetails = useCallback(
    async (uid?: string) => {
      const targetUid = uid ?? user?.uid;
      if (!targetUid) return;
      try {
        const snap = await getDoc(doc(db, 'Users', targetUid));
        if (snap.exists()) {
          setUserDetails({ ...(snap.data() as User), id: snap.id });
        }
      } catch (error) {
        reportError(error, 'refreshUserDetails');
        setUserDetails(null);
      }
    },
    [user?.uid],
  );

  useEffect(() => {
    refreshUserDetails();
  }, [refreshUserDetails]);

  // Uygulama açıkken yasaklanan kullanıcı da anında çıkış yapar.
  useEffect(() => {
    if (!user?.uid) return;
    let handled = false;
    return subscribeToUser(user.uid, details => {
      if (handled || !details?.isBanned) return;
      handled = true;
      signOutBanned(details.banReason);
    });
  }, [user?.uid, signOutBanned]);

  /** İşlem süresince yükleniyor göstergesini açar; hata olsa da kapatır. */
  const withLoading = useCallback(
    async (task: () => Promise<void>) => {
      try {
        showLoading();
        await task();
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading],
  );

  const logout = useCallback(
    () =>
      withLoading(async () => {
        await releaseFcmToken();
        await GoogleSignin.signOut().catch(() => {});
        await signOut(auth);
        setUser(null);
        setUserDetails(null);
      }),
    [withLoading],
  );

  const deleteAccount = useCallback(
    async (password?: string) => {
      try {
        // Google/Apple penceresi açılabileceği için yükleniyor göstergesi yeniden doğrulamadan sonra açılır.
        const { appleAuthorizationCode } =
          await reauthenticateForDeletion(password);
        showLoading();
        await deleteAccountWithServer(appleAuthorizationCode);
        await GoogleSignin.signOut().catch(() => {});
        await signOut(auth).catch(() => {});
        setUser(null);
        setUserDetails(null);
        showToast({
          type: 'success',
          text1: 'Hesabınız silindi',
          text2: 'Tüm verileriniz kalıcı olarak silindi.',
        });
        return true;
      } catch (error) {
        if (isCancelledError(error)) return false;
        const code = getFirebaseCode(error);
        if (
          code === 'auth/wrong-password' ||
          code === 'auth/invalid-credential' ||
          code === 'auth/invalid-login-credentials'
        ) {
          showToast({ type: 'error', text1: 'Hata', text2: 'Şifre hatalı.' });
        } else if (code === 'auth/user-mismatch') {
          showToast({
            type: 'error',
            text1: 'Hata',
            text2: 'Lütfen şu an giriş yaptığınız hesabı seçin.',
          });
        } else if (code === 'auth/too-many-requests') {
          showToast({
            type: 'error',
            text1: 'Hata',
            text2: 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin.',
          });
        } else {
          showErrorToast(error, 'ACCOUNT_DELETE');
        }
        return false;
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading],
  );

  const login = useCallback(
    (email: string, password: string) =>
      withLoading(async () => {
        await signInUser(email.toLowerCase(), password);
        // Yükleniyor göstergesi, hesabın yasak kontrolü bitene kadar açık kalır.
        const signedIn = auth.currentUser;
        if (signedIn?.emailVerified) await checkAccount(signedIn.uid);
      }),
    [withLoading, checkAccount],
  );

  const register = useCallback(
    (email: string, password: string, otherData: RegisterData) =>
      withLoading(async () => {
        await signUpUser(email, password, otherData);
        await logout();
      }),
    [withLoading, logout],
  );

  const passwordReset = useCallback(
    (email: string) => withLoading(() => resetPassword(email)),
    [withLoading],
  );

  // Sağlayıcı penceresiyle çakışmasın diye yükleniyor göstergesi hesap seçilince açılır
  // (iOS iki sunumu aynı anda açamaz); bu yüzden withLoading yerine showLoading geri çağrısı verilir.
  const socialLogin = useCallback(
    async (signIn: (onAccountSelected: () => void) => Promise<void>) => {
      try {
        await signIn(showLoading);
        const signedIn = auth.currentUser;
        if (signedIn) {
          const { banned } = await checkAccount(signedIn.uid);
          if (!banned) await refreshUserDetails(signedIn.uid);
        }
      } catch (error) {
        reportError(error, 'socialLogin');
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading, refreshUserDetails, checkAccount],
  );

  const googleLogin = useCallback(
    () => socialLogin(googleSignIn),
    [socialLogin],
  );
  const appleLogin = useCallback(() => socialLogin(appleSignIn), [socialLogin]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      userDetails,
      refreshUserDetails,
      initializing,
      login,
      register,
      logout,
      deleteAccount,
      passwordReset,
      googleLogin,
      appleLogin,
    }),
    [
      user,
      userDetails,
      refreshUserDetails,
      initializing,
      login,
      register,
      logout,
      deleteAccount,
      passwordReset,
      googleLogin,
      appleLogin,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthProvider;
