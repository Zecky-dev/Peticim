import { IconNames, IconProps } from '@components/Icon/Icon';

interface PickerItem {
  label: string;
  value: string;
}

export interface ListingItem {
  id: string;
  animalBreed: string;
  animalType: string;
  createdAt: Date;
  description: string;
  images: {
    url: string;
    publicId: string;
    uploadedAt: Date;
  }[];
  phone: string;
  sterilized?: boolean;
  vaccinated?: boolean;
  title: string;
  userId: string;
  age?: number;
  address: {
    city: string;
    district: string;
    formattedAddress: string;
    latitude: number;
    longitude: number;
  };
  views: number; // TODO: Views sistemi daha sonra yapılacak (şimdilik 0)
  status: 'approved' | 'rejected' | 'pending';
  rejectionReason: string;
  updatedAt: Date;
}

interface User {
  address: {
    formattedAddress: string;
    latitude: number;
    longitude: number;
  };
  bio: string;
  createdAt: Date;
  email: string;
  name: string;
  phone: string;
  profilePicture: {
    publicId: string;
    uploadedAt: Date;
    url: string;
  };
  surname: string;
  favorites: string[];
  isBanned: boolean;
  role: 'user' | 'admin';
  id: string;
  privacyPolicyAccepted: boolean;
}

type LocationState = {
  cities: PickerItem[];
  districts: PickerItem[];
  selectedCity: PickerItem | null;
  selectedDistrict: PickerItem | null;
};

interface Filter {
  field: string;
  operator: '<' | '<=' | '==' | '!=' | '>' | '>=' | 'array-contains' | 'in';
  value: any;
}

interface IconType {
  type?: IconNames;
  name: string;
  color?: string;
  size?: number;
}

interface OnBoardingSlide {
  id: number;
  title: string;
  subTitle: string;
  buttonText: string;
  icon: IconType;
}
