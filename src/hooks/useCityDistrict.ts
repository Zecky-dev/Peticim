import { useCallback, useState } from 'react';
import { loadCities as fetchCities, loadDistricts } from '@services/locationService';
import { reportSilently, showErrorToast } from '@utils/errors';
import type { PickerItem } from 'types/common';

/** İl/ilçe seçicilerinin verisi ve seçimi (API'den yüklenir, Türkçe sıralanır). */
export const useCityDistrict = () => {
  const [cities, setCities] = useState<PickerItem[]>([]);
  const [districts, setDistricts] = useState<PickerItem[]>([]);
  const [selectedCity, setSelectedCity] = useState<PickerItem | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<PickerItem | null>(
    null,
  );

  /**
   * İlleri yükler. `notify` false ise hata yalnızca raporlanır (ekran açılışında sessiz yükleme);
   * true ise kullanıcıya gösterilir (kullanıcı seçiciyi açtığında yeniden deneme).
   */
  const loadCities = useCallback(async (notify: boolean) => {
    try {
      setCities(await fetchCities());
    } catch (error) {
      if (notify) showErrorToast(error, 'LOCATION');
      else reportSilently(error, 'LOCATION');
    }
  }, []);

  /** İlçeleri getirip ili seçer. Başarısızsa mevcut seçim korunur ve false döner. */
  const selectCity = useCallback(async (city: PickerItem) => {
    try {
      setDistricts(await loadDistricts(Number(city.value)));
      setSelectedCity(city);
      setSelectedDistrict(null);
      return true;
    } catch (error) {
      showErrorToast(error, 'LOCATION');
      return false;
    }
  }, []);

  const reset = useCallback(() => {
    setSelectedCity(null);
    setSelectedDistrict(null);
    setDistricts([]);
  }, []);

  return {
    cities,
    districts,
    selectedCity,
    selectedDistrict,
    loadCities,
    selectCity,
    selectDistrict: setSelectedDistrict,
    reset,
  };
};
