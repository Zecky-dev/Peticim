import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

type Timestamp = FirebaseFirestoreTypes.Timestamp;

export type ListingType = 'adoption' | 'lost';
export type ListingGender = 'male' | 'female';
/** 'resolved': sahibi sahiplendirildi/bulundu olarak işaretledi; herkese açık listelerden kalkar. */
export type ListingStatus = 'approved' | 'rejected' | 'pending' | 'resolved';

export interface ListingImage {
  url: string;
  publicId: string;
  uploadedAt: Timestamp;
}

export interface ListingAddress {
  city: string;
  district: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
}

export interface ListingItem {
  id: string;
  /** Alan yoksa (eski ilanlar) 'adoption' kabul edilir. */
  listingType?: ListingType;
  animalBreed: string;
  animalType: string;
  createdAt: Timestamp;
  description: string;
  images: ListingImage[];
  phone: string;
  sterilized?: boolean;
  vaccinated?: boolean;
  title: string;
  userId: string;
  age?: number;
  gender?: ListingGender;
  /** İlan sahibi WhatsApp ile iletişime açık mı? (yoksa açık kabul edilir) */
  whatsappEnabled?: boolean;
  address: ListingAddress;
  views: number;
  status: ListingStatus;
  rejectionReason?: string;
  updatedAt?: Timestamp;
}

/** İlan oluşturma isteğinin gövdesi (durum, görüntülenme ve konum kodu sunucuda belirlenir). */
export type CreateListingPayload = {
  listingType: ListingType;
  title: string;
  description: string;
  phone: string;
  animalType: string;
  animalBreed: string;
  gender: ListingGender | '';
  age: number | null;
  vaccinated: boolean | null;
  sterilized: boolean | null;
  whatsappEnabled: boolean;
  address: {
    city?: string;
    district?: string;
    formattedAddress: string;
    latitude: number;
    longitude: number;
  };
};
