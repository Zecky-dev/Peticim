import {
  collection,
  getDocs,
  type FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import type { AnimalCategory } from 'types/animal';
import { db } from './firebase';

type DocSnapshot = FirebaseFirestoreTypes.QueryDocumentSnapshot;

/**
 * Hayvan kategorilerini (tür + cinsler) Firestore'dan okur; yazma yalnızca yönetim panelindendir.
 * Hata olursa fırlatır; çağıran gömülü yedek listeye düşer.
 */
export const getAnimalCategories = async (): Promise<AnimalCategory[]> => {
  const snapshot = await getDocs(collection(db, 'AnimalCategories'));
  return snapshot.docs
    .map((snap: DocSnapshot): AnimalCategory => {
      const d = snap.data();
      return {
        id: snap.id,
        name: String(d.name ?? snap.id),
        plural: typeof d.plural === 'string' && d.plural ? d.plural : `Tüm ${d.name ?? snap.id}`,
        order: typeof d.order === 'number' ? d.order : 0,
        active: d.active !== false,
        showInFilter: d.showInFilter === true,
        breeds: Array.isArray(d.breeds)
          ? d.breeds.filter((b: unknown): b is string => typeof b === 'string')
          : [],
        imageUrl: typeof d.imageUrl === 'string' ? d.imageUrl : '',
      };
    })
    .sort((a: AnimalCategory, b: AnimalCategory) => a.order - b.order || a.name.localeCompare(b.name, 'tr'));
};
