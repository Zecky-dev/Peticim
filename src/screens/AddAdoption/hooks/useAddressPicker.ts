import { useEffect } from 'react';
import { findCoordinates } from '@services/locationService';
import { showToast } from '@config/toastConfig';
import { useCityDistrict } from '@hooks/useCityDistrict';
import useLocation from '@hooks/useLocation';
import { showErrorToast } from '@utils/errors';
import type { AdoptionForm } from '../types';

/**
 * Konum adımı: il/ilçe seçimi ya da cihaz konumuyla adresi forma yazar.
 * İller yalnızca konum adımına gelinince yüklenir; sekme uygulama açılışında da bağlandığı için
 * ana sayfada, kullanıcı ilan vermeden hata göstermesin.
 */
export const useAddressPicker = (form: AdoptionForm, active: boolean) => {
  const { getLocationInfo } = useLocation();
  const cityDistrict = useCityDistrict();
  const { cities, selectedCity, selectedDistrict, loadCities } = cityDistrict;
  const { setFieldValue } = form;

  useEffect(() => {
    if (active && cities.length === 0) loadCities(true);
  }, [active, cities.length, loadCities]);

  // İl + ilçe seçilince koordinat bulunur ve adres forma yazılır.
  useEffect(() => {
    if (!selectedCity || !selectedDistrict) return;
    (async () => {
      try {
        const coords = await findCoordinates(
          selectedCity.label,
          selectedDistrict.label,
        );
        if (!coords) {
          showToast({
            type: 'error',
            text1: 'Hata',
            text2:
              'Konum bilgisi alınırken hata meydana geldi, mevcut konumumu kullan seçeneğini deneyin.',
          });
          return;
        }
        setFieldValue('address', {
          city: selectedCity.label,
          district: selectedDistrict.label,
          formattedAddress: `${selectedDistrict.label}, ${selectedCity.label}, Türkiye`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      } catch (error) {
        showErrorToast(error, 'LOCATION');
      }
    })();
  }, [selectedCity, selectedDistrict, setFieldValue]);

  const fillFromCurrentLocation = async () => {
    const info = await getLocationInfo();
    if (!info) return;
    setFieldValue('address', info);
    cityDistrict.reset();
  };

  return { ...cityDistrict, fillFromCurrentLocation };
};
