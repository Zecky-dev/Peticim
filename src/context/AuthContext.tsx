import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  FirebaseAuthTypes,
  onAuthStateChanged,
  signOut,
} from '@react-native-firebase/auth';
import { doc, getDoc } from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth, db } from '@services/firebase';
import {
  appleSignIn,
  googleSignIn,
  releaseFcmToken,
  resetPassword,
  signInUser,
  signUpUser,
} from '@services/authService';
import { reportError } from '@utils/errors';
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

  // E-postası doğrulanmamış hesaplar oturum açmış sayılmaz.
  useEffect(
    () =>
      onAuthStateChanged(auth, firebaseUser => {
        if (firebaseUser?.emailVerified) {
          setUser(firebaseUser);
        } else {
          setUser(null);
          setUserDetails(null);
        }
        setInitializing(false);
      }),
    [],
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

  const login = useCallback(
    (email: string, password: string) =>
      withLoading(async () => {
        await signInUser(email.toLowerCase(), password);
      }),
    [withLoading],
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
        if (signedIn) await refreshUserDetails(signedIn.uid);
      } catch (error) {
        reportError(error, 'socialLogin');
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading, refreshUserDetails],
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
