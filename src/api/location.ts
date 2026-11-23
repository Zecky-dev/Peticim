import { isAxiosError } from 'axios';
import axiosClient from './client';

export type LocationOption = { id: number; name: string };

/** Nominatim `address` nesnesi: yalnızca kullandığımız alanlar. */
export type ReverseAddress = Partial<
  Record<
    | 'road'
    | 'suburb'
    | 'town'
    | 'province'
    | 'country'
    | 'city'
    | 'state'
    | 'county'
    | 'city_district'
    | 'district',
    string
  >
>;

// Hata olursa fırlatır; çağıran ekran kullanıcıya bildirmeli (boş liste ile karıştırılmaz).

export const getCities = async () => {
  const res = await axiosClient.get<LocationOption[]>('/location/cities');
  return res.data;
};

export const getDistricts = async (provinceId: number) => {
  const res = await axiosClient.get<LocationOption[]>('/location/districts', {
    params: { provinceId },
  });
  return res.data;
};

/** İl + ilçe (+ isteğe bağlı mahalle) için koordinat. Bulunamazsa null. */
export const getCoordinates = async (
  city: string,
  district: string,
  neighborhood?: string,
): Promise<{ latitude: number; longitude: number } | null> => {
  try {
    const res = await axiosClient.get('/location/coordinates', {
      params: { city, district, neighborhood },
    });
    return {
      latitude: parseFloat(res.data.latitude),
      longitude: parseFloat(res.data.longitude),
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};

/** Koordinattan adres bileşenleri. */
export const reverseGeocode = async (latitude: number, longitude: number) => {
  const res = await axiosClient.get<{
    address: ReverseAddress | null;
    displayName: string | null;
  }>('/location/reverse', { params: { lat: latitude, lon: longitude } });
  return res.data;
};
