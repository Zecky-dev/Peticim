import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { AnimalTile, AppModal, Button, Icon, Picker } from '@components';
import { getAnimalImage } from '@constants/animalImages';
import { useAnimalCategories } from '@hooks/useAnimalCategories';
import colors from '@utils/colors';
import type { ListingType } from 'types/listing';
import { getAnimalTypes } from '../../utils';
import type { useAdoptionFilters } from '../../hooks/useAdoptionFilters';
import styles from '../../Adoptions.style';

type FilterModalProps = {
  state: ReturnType<typeof useAdoptionFilters>;
};

const LISTING_TYPES: { key: ListingType; label: string; icon: string }[] = [
  { key: 'adoption', label: 'Sahiplendirme', icon: 'hand-heart' },
  { key: 'lost', label: 'Kayıp', icon: 'magnify' },
];

const SectionTitle = ({ icon, title }: { icon: string; title: string }) => (
  <View style={styles.filterTitleRow}>
    <Icon name={icon} size={20} color={colors.primaryStrong} />
    <Text style={styles.filterTitle}>{title}</Text>
  </View>
);

/** İlan türü, hayvan türü ve il/ilçe süzgeçlerinin düzenlendiği alt sayfa. */
const FilterModal = ({ state }: FilterModalProps) => {
  const { location } = state;
  const { filterCategories } = useAnimalCategories();
  const selectedTypes = getAnimalTypes(state.draftFilters);

  return (
    <AppModal
      visible={state.modalVisible}
      onClose={state.closeModal}
      title="İlanı Filtrele"
      height="78%"
      centerTitle
      footer={
        <View style={styles.filterFooter}>
          <Button
            label="Sıfırla"
            backgroundColor={colors.primarySoft}
            labelColor={colors.primaryStrong}
            shape="pill"
            additionalStyles={{ container: styles.resetButton }}
            icon={<Icon name="restore" size={20} color={colors.primaryStrong} />}
            onPress={state.reset}
          />
          <Button
            label="Filtreleri Uygula"
            shape="pill"
            backgroundColor={colors.primaryLight}
            additionalStyles={{ container: styles.applyButton }}
            icon={<Icon name="filter-variant" size={22} color={colors.white} />}
            onPress={state.apply}
          />
        </View>
      }
    >
      <View style={styles.filterSection}>
        <SectionTitle icon="clipboard-text-outline" title="İlan Türü" />
        <View style={styles.typeRow}>
          {LISTING_TYPES.map(option => {
            const active = state.draftType === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                activeOpacity={0.8}
                style={[styles.typeOption, active && styles.typeOptionActive]}
                // Seçili seçeneğe tekrar dokunmak filtreyi kaldırır.
                onPress={() =>
                  state.setDraftType(active ? null : option.key)
                }
              >
                <Icon
                  name={option.icon}
                  size={18}
                  color={active ? colors.primaryStrong : colors.iconMuted}
                />
                <Text style={[styles.typeText, active && styles.typeTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.filterSection}>
        <SectionTitle icon="paw" title="Hayvan Türü" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterButtonsContainer}
        >
          {filterCategories.map(animal => (
            <AnimalTile
              key={animal.id}
              label={animal.name}
              image={getAnimalImage(animal)}
              subtitle={animal.plural}
              selected={selectedTypes.includes(animal.name)}
              onPress={() => state.toggleDraftAnimal(animal.name)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.filterSection}>
        <SectionTitle icon="map-marker-outline" title="Konum / Bölge" />
        <Picker
          variant="pill"
          hideLabel
          leftIcon="city-variant"
          items={location.cities}
          label="Şehir"
          value={location.selectedCity?.value ?? null}
          onSelect={state.selectCity}
          onDeselect={state.clearCity}
        />
        <Picker
          variant="pill"
          hideLabel
          leftIcon="map-marker-outline"
          label="İlçe"
          disabled={!location.selectedCity}
          items={location.districts}
          value={location.selectedDistrict?.value ?? null}
          onSelect={state.selectDistrict}
          onDeselect={state.clearDistrict}
        />
      </View>
    </AppModal>
  );
};

export default FilterModal;
