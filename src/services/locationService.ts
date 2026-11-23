import Geolocation from 'react-native-geolocation-service';
import * as geofire from 'geofire-common';
import {
  getCities,
  getCoordinates,
  getDistricts,
  reverseGeocode,
  type LocationOption,
} from '@api/location';
import type { PickerItem } from 'types/common';

export type DeviceLocation = {
  latitude: number;
  longitude: number;
  formattedAddress: string;
  city: string;
  district: string;
  geohash: string;
};

/** API seçeneklerini Türkçe sıralı seçici öğelerine çevirir. */
const toPickerItems = (options: LocationOption[]): PickerItem[] =>
  options
    .map(option => ({ label: option.name, value: String(option.id) }))
    .sort((a, b) =>
      a.label.localeCompare(b.label, 'tr', { sensitivity: 'base' }),
    );

/** İller (Türkçe sıralı). Hata olursa fırlatır. */
export const loadCities = async (): Promise<PickerItem[]> =>
  toPickerItems(await getCities());

/** Bir ilin ilçeleri (Türkçe sıralı). Hata olursa fırlatır. */
export const loadDistricts = async (cityId: number): Promise<PickerItem[]> =>
  toPickerItems(await getDistricts(cityId));

/** İl + ilçe için koordinat; bulunamazsa null. */
export const findCoordinates = getCoordinates;

/** Cihazın anlık konumunu okur. İzin alınmış olmalıdır; başarısızsa fırlatır. */
export const getDevicePosition = () =>
  new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => resolve(position.coords),
      reject,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  });

/** İzin ister (iOS); verildiyse true. Android izni hook tarafında istenir. */
export const requestIosLocationPermission = async () =>
  (await Geolocation.requestAuthorization('whenInUse')) === 'granted';

/** Koordinatı adrese çevirir (il, ilçe, biçimli adres) ve konum kodunu ekler. */
export const describeLocation = async (
  latitude: number,
  longitude: number,
): Promise<DeviceLocation> => {
  const geo = await reverseGeocode(latitude, longitude);
  const addr = geo.address;
  let formattedAddress = '';
  let city = '';
  let district = '';

  if (addr) {
    formattedAddress = [
      addr.road,
      addr.suburb,
      addr.town,
      addr.province,
      addr.country,
    ]
      .filter(Boolean)
      .join(', ');
    city = addr.province || addr.city || addr.town || addr.state || '';
    // İlçe: Nominatim Türkiye'de ilçeyi `town`/`county`/`city_district` ile verir; `suburb` mahalledir
    // (ilçe filtresi ve il/ilçe seçiciyle eşleşmesi için mahalle ilçe olarak yazılmamalı).
    district =
      addr.town ||
      addr.county ||
      addr.city_district ||
      addr.district ||
      addr.suburb ||
      '';
  } else if (geo.displayName) {
    formattedAddress = geo.displayName;
  }

  return {
    latitude,
    longitude,
    formattedAddress,
    city,
    district,
    geohash: geofire.geohashForLocation([latitude, longitude]),
  };
};
