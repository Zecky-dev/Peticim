import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface UserAddress {
  formattedAddress: string;
  latitude: number;
  longitude: number;
  city?: string;
  district?: string;
}

export interface User {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  bio: string;
  address: UserAddress | null;
  profilePicture: {
    publicId: string;
    uploadedAt: FirebaseFirestoreTypes.Timestamp;
    url: string;
  } | null;
  /** Favori ilan kimlikleri. */
  favorites: string[];
  isBanned: boolean;
  /** Yönetici yasak sebebi (yasaklıysa). */
  banReason?: string | null;
  role: 'user' | 'admin';
  privacyPolicyAccepted: boolean;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}
