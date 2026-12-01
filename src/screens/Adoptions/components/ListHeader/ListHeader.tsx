import React, { useRef } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AnimalTile, Icon } from '@components';
import { ANIMAL_IMAGES, getAnimalImage } from '@constants/animalImages';
import { useAnimalCategories } from '@hooks/useAnimalCategories';
import colors from '@utils/colors';
import type { ListingType } from 'types/listing';
import InformationBox from '../InformationBox';
import styles from '../../Adoptions.style';

const CHIP_WIDTH = 88;
const CHIP_GAP = 10;

type ListHeaderProps = {
  searchText: string;
  onSearchChange: (text: string) => void;
  onOpenFilters: () => void;
  /** Filtre simgesinde "etkin" noktası gösterilir. */
  isFiltered: boolean;
  selectedAnimal: string | null;
  onSelectAnimal: (type: string | null) => void;
  listingType: ListingType | null;
};

/** Liste başı: arama + filtre düğmesi, hızlı tür seçimi, bilgi kutusu ve bölüm başlığı. */
const ListHeader = ({
  searchText,
  onSearchChange,
  onOpenFilters,
  isFiltered,
  selectedAnimal,
  onSelectAnimal,
  listingType,
}: ListHeaderProps) => {
  const chipsRef = useRef<ScrollView>(null);
  const { filterCategories } = useAnimalCategories();

  // Seçilen kutucuğu (yarım görünse bile) ekranın ortasına kaydırır.
  const scrollToChip = (index: number) => {
    const viewWidth = Dimensions.get('window').width - 32;
    const x = index * (CHIP_WIDTH + CHIP_GAP) - (viewWidth - CHIP_WIDTH) / 2;
    chipsRef.current?.scrollTo({ x: Math.max(0, x), animated: true });
  };

  const select = (type: string | null, index: number) => {
    scrollToChip(index);
    onSelectAnimal(type);
  };

  return (
    <View style={styles.listHeader}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Icon name="magnify" size={20} color={colors.primaryStrong} />
          <TextInput
            value={searchText}
            onChangeText={onSearchChange}
            placeholder="Cins, şehir veya isim ara..."
            placeholderTextColor="#6B7280"
            style={styles.searchInput}
            returnKeyType="search"
            autoFocus={false}
          />
          {!!searchText && (
            <TouchableOpacity hitSlop={10} onPress={() => onSearchChange('')}>
              <Icon name="close-circle" size={18} color={colors.placeholder} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.filterIconButton}
          activeOpacity={0.8}
          onPress={onOpenFilters}
        >
          <Icon name="tune-variant" size={22} color={colors.primaryStrong} />
          {isFiltered && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      <View style={styles.chipsWrapper}>
        <ScrollView
          ref={chipsRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <AnimalTile
            label="Tümü"
            image={ANIMAL_IMAGES.all}
            selected={!selectedAnimal}
            onPress={() => select(null, 0)}
          />
          {filterCategories.map((animal, index) => (
            <AnimalTile
              key={animal.id}
              label={animal.name}
              image={getAnimalImage(animal)}
              selected={selectedAnimal === animal.name}
              onPress={() => select(animal.name, index + 1)}
            />
          ))}
        </ScrollView>
      </View>

      <InformationBox />
      <Text style={styles.sectionTitle}>
        {listingType === 'lost' ? 'Kayıp İlanları' : 'Hayvan İlanları'}
      </Text>
    </View>
  );
};

export default ListHeader;
