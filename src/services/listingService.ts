import { db } from './firebase';
import type { Asset } from 'react-native-image-picker';
import {
  doc,
  collection,
  query,
  getDocs,
  orderBy,
  limit,
  startAfter,
  getDoc,
  where,
  documentId,
  startAt,
  endAt,
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import {
  createListingRemote,
  deleteListingRemote,
  setListingResolvedRemote,
  registerViewRemote,
  reportListingRemote,
  CreateListingPayload,
  ListingReport,
} from '@api/listing';
import { addFavoriteRemote, removeFavoriteRemote } from '@api/users';
import { showToast } from '@config/toastConfig';
import { getApiErrorCode, reportError, showErrorToast } from '@utils/errors';
import type { Filter } from 'types/common';
import type { ListingItem } from 'types/listing';
import * as geofire from 'geofire-common';

type Query = FirebaseFirestoreTypes.Query;
type DocSnapshot = FirebaseFirestoreTypes.QueryDocumentSnapshot;

export type ListingsPage = {
  listings: ListingItem[];
  lastDoc: DocSnapshot | null;
};

const listingsCollection = collection(db, 'Listings');

const toListing = (snapshot: DocSnapshot): ListingItem =>
  ({ id: snapshot.id, ...snapshot.data() }) as ListingItem;

const applyFilters = (
  q: Query,
  filters?: Filter[],
  onlyApproved: boolean = true,
) => {
  if (onlyApproved) {
    q = query(q, where('status', '==', 'approved'));
  }
  if (!filters) return q;
  const animalTypeFilter = filters.find(f => f.field === 'animalType');
  const otherFilters = filters.filter(f => f.field !== 'animalType');

  if (animalTypeFilter) {
    q = query(q, where('animalType', 'in', animalTypeFilter.value));
  }
  otherFilters.forEach(filter => {
    q = query(q, where(filter.field, filter.operator, filter.value));
  });

  return q;
};

// ============================
// CREATE LISTING
// ============================
export const createListing = async (
  listingData: CreateListingPayload,
  images: Asset[],
): Promise<boolean> => {
  if (!listingData || images.length === 0) return false;

  try {
    // İlan ve görseller tek istekte yazılır; sunucu başarısız olursa hiçbir şey oluşmaz.
    await createListingRemote(listingData, images);
    return true;
  } catch (error) {
    showErrorToast(error, 'LISTING_CREATE');
    return false;
  }
};

// ============================
// GET LISTINGS
// ============================
export const getListings = async (
  filters: Filter[] = [],
  onlyApproved: boolean = true,
  startAfterDoc: DocSnapshot | null = null,
  pageSize: number = 25,
): Promise<ListingsPage> => {
  try {
    let q: Query = query(
      listingsCollection,
      orderBy('createdAt', 'desc'),
      limit(pageSize),
    );
    q = applyFilters(q, filters, onlyApproved);
    if (startAfterDoc) q = query(q, startAfter(startAfterDoc));

    const snapshot = await getDocs(q);
    if (snapshot.empty) return { listings: [], lastDoc: null };

    const listings = snapshot.docs.map(toListing);
    // Eksik sayfa geldiyse liste bitmiştir: gereksiz bir "boş sayfa" sorgusu yapılmaz.
    const lastDoc =
      snapshot.docs.length < pageSize
        ? null
        : snapshot.docs[snapshot.docs.length - 1];
    return { listings, lastDoc };
  } catch (error) {
    reportError(error, 'getListings', { filters });
    // Hatayı yutmak "ilan yok" gibi görünür ve react-query'nin yeniden denemesini engeller.
    throw error;
  }
};

// ============================
// TOGGLE FAVORITE
// ============================
export const toggleFavorite = async (listingId?: string, userId?: string) => {
  if (!listingId || !userId) {
    showToast({
      type: 'error',
      text1: 'Hata',
      text2: 'Geçersiz parametreler.',
    });
    return false;
  }

  try {
    const userRef = doc(db, 'Users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) return false;

    const userData = userDoc.data();
    const favorites = userData?.favorites || [];

    if (favorites.includes(listingId)) {
      await removeFavoriteRemote(listingId);
    } else {
      await addFavoriteRemote(listingId);
    }
    return true;
  } catch (error) {
    showErrorToast(error, 'FAVORITE');
    return false;
  }
};

// ============================
// GET LISTINGS BY IDS
// ============================
export const getListingsByIds = async (
  listingIds: string[],
): Promise<ListingItem[]> => {
  if (!listingIds || listingIds.length === 0) return [];

  try {
    const chunks: string[][] = [];
    for (let i = 0; i < listingIds.length; i += 10) {
      chunks.push(listingIds.slice(i, i + 10));
    }

    const allListings: ListingItem[] = [];

    for (const chunk of chunks) {
      const q = query(
        listingsCollection,
        where(documentId(), 'in', chunk),
        where('status', '==', 'approved'),
      );
      const documentSnapshots = await getDocs(q);
      allListings.push(...documentSnapshots.docs.map(toListing));
    }

    return allListings.sort(
      (a, b) =>
        (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
  } catch (error) {
    reportError(error, 'getListingsByIds', { listingIds });
    return [];
  }
};

// ============================
// GET NEARBY LISTINGS
// ============================
export const getNearbyListings = async (
  center: { latitude: number; longitude: number },
  radius: number,
): Promise<ListingItem[]> => {
  try {
    const radiusInM = radius * 1000;
    const bounds = geofire.geohashQueryBounds(
      [center.latitude, center.longitude],
      radiusInM,
    );
    const promises = bounds
      .map(b =>
        query(
          listingsCollection,
          orderBy('geohash'),
          startAt(b[0]),
          endAt(b[1]),
        ),
      )
      .map(q => getDocs(q));

    const snapshots = await Promise.all(promises);
    const matchingDocs: ListingItem[] = [];

    snapshots.forEach((snap: FirebaseFirestoreTypes.QuerySnapshot) => {
      snap.docs.forEach((docSnap: DocSnapshot) => {
        const lat = docSnap.get('address.latitude') as number;
        const lng = docSnap.get('address.longitude') as number;
        const distanceInKm = geofire.distanceBetween(
          [lat, lng],
          [center.latitude, center.longitude],
        );
        const distanceInM = distanceInKm * 1000;
        if (distanceInM <= radiusInM && docSnap.get('status') === 'approved') {
          matchingDocs.push(toListing(docSnap));
        }
      });
    });

    return matchingDocs;
  } catch (error) {
    reportError(error, 'getNearbyListings', { center, radius });
    return [];
  }
};

// ============================
// DELETE LISTING
// ============================
export const deleteListing = async (
  listingId?: string,
  userId?: string,
): Promise<boolean> => {
  if (!listingId || !userId) return false;

  try {
    // Sunucu görselleri, viewers alt koleksiyonunu, raporları ve ilanı birlikte siler; hata olursa
    // ilan korunur ve kullanıcı tekrar deneyebilir.
    await deleteListingRemote(listingId);
    return true;
  } catch (error) {
    showErrorToast(error, 'LISTING_DELETE');
    return false;
  }
};

// ============================
// REPORT LISTING
// ============================
export const reportListing = async (
  report: ListingReport,
  listingId?: string,
  userId?: string,
) => {
  if (!report || !listingId || !userId) return;

  const alreadyReported = () =>
    showToast({
      type: 'info',
      text1: 'Bilgilendirme',
      text2: 'Bu ilanı daha önce raporladınız, raporunuz inceleniyor..',
      duration: 'medium',
    });

  try {
    // Okuma Firestore'dan (gereksiz istek göndermemek için); yazma API üzerinden.
    const userReportDoc = await getDoc(
      doc(db, 'ListingReports', listingId, 'reports', `${userId}_${listingId}`),
    );
    if (userReportDoc.exists()) {
      alreadyReported();
      return;
    }
    await reportListingRemote(listingId, {
      selectedReason: report.selectedReason || 'Neden belirtilmemiş',
      reasonText: report.reasonText || '',
      imageUrl: report.imageUrl,
    });
    showToast({
      type: 'success',
      text1: 'Başarılı',
      text2: 'Raporunuz başarıyla iletildi, en yakın sürede incelenecektir.',
      duration: 'medium',
    });
  } catch (error) {
    if (getApiErrorCode(error) === 'already_reported') {
      alreadyReported();
      return;
    }
    showErrorToast(error, 'LISTING_REPORT');
  }
};

// ============================
// GET APPROVED LISTINGS BY USER ID
// ============================
export const getListingsByUserId = async (
  userId: string,
): Promise<ListingItem[]> => {
  if (!userId) return [];

  try {
    const q = query(
      listingsCollection,
      where('userId', '==', userId),
      // Sahiplendirilen/bulunan ilanlar da (damgalı) profilde görünür.
      where('status', 'in', ['approved', 'resolved']),
      orderBy('createdAt', 'desc'),
      limit(50),
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) return [];

    return snapshot.docs.map(toListing);
  } catch (error) {
    showErrorToast(error, 'LISTING_LIST');
    return [];
  }
};

// ============================
// REGISTER VIEW (günde en çok 1 kez / kullanıcı)
// ============================
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * İlan görüntülenmesini sayar. Aynı kullanıcı için 24 saatte en çok bir kez artar; kesin kural
 * sunucudadır. Burada yalnızca gereksiz istek göndermemek için kendi görüntüleme kaydına bakılır.
 * Sayıldıysa true döner. Hata sessizce yutulur (sayaç, kullanıcı akışını bozmamalı).
 */
export const registerListingView = async (
  listingId?: string,
  userId?: string,
): Promise<boolean> => {
  if (!listingId || !userId) return false;
  try {
    const snap = await getDoc(doc(db, 'Listings', listingId, 'viewers', userId));
    const last = snap.exists() ? snap.data()?.at?.toMillis?.() : undefined;
    if (typeof last === 'number' && Date.now() - last < DAY_MS) return false;
    return await registerViewRemote(listingId);
  } catch {
    return false;
  }
};

// ============================
// MARK RESOLVED (Sahiplendirildi / Bulundu)
// ============================
/**
 * İlan sahibi ilanı tamamlandı olarak işaretler ('resolved'): ilan herkese açık listelerden kalkar,
 * sahibinin "İlanlarım" listesinde durur. `resolved=false` ilanı yeniden yayına alır.
 * Kurallar yalnızca sahibine ve yalnızca approved <-> resolved geçişine izin verir.
 */
export const setListingResolved = async (
  listingId: string,
  resolved: boolean,
): Promise<boolean> => {
  try {
    await setListingResolvedRemote(listingId, resolved);
    return true;
  } catch (error) {
    showErrorToast(error, 'LISTING_RESOLVE');
    return false;
  }
};
