import { auth } from '@services/firebase';
import { getIdToken } from '@react-native-firebase/auth';
export const getValidToken = async () => {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  try {
    return await getIdToken(currentUser, false);
  } catch {
    return null;
  }
};
