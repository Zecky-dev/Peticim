import { useEffect, useState } from 'react';
import { useAuth } from '@context/AuthContext';
import { subscribeToUser } from '@services/userService';
import type { User } from 'types/user';

/** İlan sahibinin profilini canlı dinler (oturum açık olmalı). */
export const useOwnerDetails = (ownerId: string) => {
  const [owner, setOwner] = useState<User | null>(null);
  const { user } = useAuth();
  const signedIn = !!user;

  useEffect(() => {
    if (!ownerId || !signedIn) {
      setOwner(null);
      return;
    }
    return subscribeToUser(ownerId, setOwner);
  }, [ownerId, signedIn]);

  return owner;
};
