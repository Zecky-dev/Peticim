import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import {
  AnimalTile,
  Icon,
  Picker,
  ErrorAnchor,
  ScrollSection,
} from '@components';
import { ANIMAL_IMAGES } from '@constants/animalImages';
import colors from '@utils/colors';
import type { PickerItem } from 'types/common';
import animalData from '../../animalData.json';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

/** 4. adım: hayvan türü ve cinsi. */
const AnimalStep = ({ form, error }: StepProps) => {
  const { animalType, animalBreed } = form.values;

  const breeds = useMemo<PickerItem[]>(
    () =>
      (animalData.find(animal => animal.type === animalType)?.breeds ?? []).map(
        breed => ({ value: breed, label: breed }),
      ),
    [animalType],
  );

  const selectType = (type: string) => {
    const hasHealthOptions = type === 'Köpek' || type === 'Kedi';
    form.setValues({
      ...form.values,
      animalType: type,
      animalBreed: '',
      vaccinated: hasHealthOptions ? false : null,
      sterilized: hasHealthOptions ? false : null,
    });
  };

  return (
    <>
      <ScrollSection style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Icon name="paw" size={22} color={colors.primaryStrong} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>
              Hayvan Türü <Text style={styles.required}>*</Text>
            </Text>
            <Text style={styles.cardSub}>
              {animalType
                ? `${animalType} seçildi`
                : 'İlanınızdaki dostumuzun türünü seçin'}
            </Text>
          </View>
        </View>
        <View style={styles.typeGrid}>
          {animalData.map(animal => (
            <AnimalTile
              key={animal.type}
              label={animal.type}
              image={ANIMAL_IMAGES[animal.type]}
              selected={animalType === animal.type}
              onPress={() => selectType(animal.type)}
              width="23%"
              height={92}
            />
          ))}
        </View>
        {!!error('animalType') && (
          <ErrorAnchor><Text style={styles.errorText}>{error('animalType')}</Text></ErrorAnchor>
        )}
      </ScrollSection>

      <ScrollSection style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Icon name="shape-outline" size={22} color={colors.primaryStrong} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>
              Cinsi / Irkı <Text style={styles.required}>*</Text>
            </Text>
            <Text style={styles.cardSub}>
              {breeds.length > 0
                ? 'Listeden en yakın cinsi seçin'
                : 'Önce hayvan türünü seçin'}
            </Text>
          </View>
        </View>
        {breeds.length > 0 && (
          <Picker
            variant="pill"
            hideLabel
            leftIcon="shape-outline"
            label="Cins"
            items={breeds}
            value={animalBreed}
            onSelect={item => form.setFieldValue('animalBreed', item.value)}
            error={error('animalBreed')}
          />
        )}
      </ScrollSection>
    </>
  );
};

export default AnimalStep;
