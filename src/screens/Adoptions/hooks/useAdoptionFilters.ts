import { useCallback, useState } from 'react';
import { useCityDistrict } from '@hooks/useCityDistrict';
import type { Filter } from 'types/common';
import type { ListingType } from 'types/listing';
import type { PickerItem } from 'types/common';
import {
  CITY_FIELD,
  DISTRICT_FIELD,
  replaceLocationFilter,
  selectSingleAnimalType,
  toggleAnimalType,
} from '../utils';

/** Başlangıçta ilan türü seçili değildir (null): tüm türler listelenir. */
const DEFAULT_TYPE: ListingType | null = null;

/**
 * Filtre durumu: uygulanmış süzgeçler ile filtre sayfasında düzenlenen taslak ayrı tutulur;
 * "Uygula" taslağı geçerli kılar. İl/ilçe seçimi taslağa yazılır.
 */
export const useAdoptionFilters = () => {
  const [filters, setFilters] = useState<Filter[]>([]);
  const [listingType, setListingType] = useState<ListingType | null>(DEFAULT_TYPE);
  const [draftFilters, setDraftFilters] = useState<Filter[]>([]);
  const [draftType, setDraftType] = useState<ListingType | null>(DEFAULT_TYPE);
  const [modalVisible, setModalVisible] = useState(false);
  const location = useCityDistrict();
  const { loadCities, reset: resetLocation } = location;

  // İller filtre içindir: ana sayfa açılışında sessiz yüklenir; yüklenememişse kullanıcı
  // filtreyi açtığında yeniden denenir ve hata o zaman gösterilir.
  const warmUpCities = useCallback(() => loadCities(false), [loadCities]);

  const openModal = () => {
    setDraftType(listingType);
    setModalVisible(true);
    if (location.cities.length === 0) loadCities(true);
  };

  const apply = () => {
    setFilters(draftFilters);
    setListingType(draftType);
    setModalVisible(false);
  };

  const reset = () => {
    setFilters([]);
    setDraftFilters([]);
    setListingType(DEFAULT_TYPE);
    setDraftType(DEFAULT_TYPE);
    resetLocation();
    setModalVisible(false);
  };

  /** Üstteki hızlı tür seçimi: anında uygular, konum süzgeçleri korunur. */
  const quickSelectAnimal = (type: string | null) => {
    const next = selectSingleAnimalType(filters, type);
    setFilters(next);
    setDraftFilters(next);
  };

  const toggleDraftAnimal = (type: string) =>
    setDraftFilters(prev => toggleAnimalType(prev, type));

  const selectCity = async (city: PickerItem) => {
    if (!(await location.selectCity(city))) return;
    setDraftFilters(prev =>
      replaceLocationFilter(prev, [CITY_FIELD, DISTRICT_FIELD], {
        field: CITY_FIELD,
        value: city.label,
      }),
    );
  };

  /** Seçili şehre tekrar dokunulunca: şehir ve ona bağlı ilçe seçimi kalkar. */
  const clearCity = () => {
    resetLocation();
    setDraftFilters(prev =>
      prev.filter(f => f.field !== CITY_FIELD && f.field !== DISTRICT_FIELD),
    );
  };

  const clearDistrict = () => {
    location.selectDistrict(null);
    setDraftFilters(prev => prev.filter(f => f.field !== DISTRICT_FIELD));
  };

  const selectDistrict = (district: PickerItem) => {
    location.selectDistrict(district);
    setDraftFilters(prev =>
      replaceLocationFilter(prev, [DISTRICT_FIELD], {
        field: DISTRICT_FIELD,
        value: district.label,
      }),
    );
  };

  return {
    filters,
    listingType,
    isFiltered: filters.length > 0 || listingType !== DEFAULT_TYPE,
    draftFilters,
    draftType,
    setDraftType,
    modalVisible,
    closeModal: () => setModalVisible(false),
    location,
    warmUpCities,
    openModal,
    apply,
    reset,
    quickSelectAnimal,
    toggleDraftAnimal,
    selectCity,
    selectDistrict,
    clearCity,
    clearDistrict,
  };
};
