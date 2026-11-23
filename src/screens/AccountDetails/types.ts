import type { UserAddress } from 'types/user';

export interface AccountFormValues {
  name: string;
  surname: string;
  phone: string;
  bio: string;
  /** Adres yoksa `formattedAddress` boştur. */
  address: UserAddress;
}
