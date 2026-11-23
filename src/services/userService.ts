import { doc, onSnapshot } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { reportError } from '@utils/errors';
import type { User } from 'types/user';

/** Bir kullanıcının profilini canlı dinler. Dönen fonksiyon aboneliği bitirir. */
export const subscribeToUser = (
  userId: string,
  onChange: (user: User | null) => void,
) =>
  onSnapshot(
    doc(db, 'Users', userId),
    snap =>
      onChange(snap.exists() ? ({ ...snap.data(), id: userId } as User) : null),
    error => reportError(error, 'subscribeToUser'),
  );
