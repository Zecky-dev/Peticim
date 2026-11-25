import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Icon,
  ErrorAnchor,
  ScrollSection,
} from '@components';
import colors from '@utils/colors';
import type { ListingGender } from 'types/listing';
import SegmentedToggle from '../SegmentedToggle';
import TipsCard from '../TipsCard';
import type { StepProps } from '../../types';
import { hasHealthOptions, isLostListing } from '../../utils';
import styles from '../../AddAdoption.style';

const MIN_AGE = 0.5;
const MAX_AGE = 20;
const AGE_STEP = 0.5;

const GENDERS: {
  value: ListingGender;
  label: string;
  icon: string;
  tone: string;
  soft: string;
}[] = [
  { value: 'male', label: 'Erkek', icon: 'gender-male', tone: colors.male, soft: colors.maleSoft },
  { value: 'female', label: 'Dişi', icon: 'gender-female', tone: colors.female, soft: colors.femaleSoft },
];

const AGE_TIPS = [
  {
    icon: 'cake-variant-outline',
    text: 'Tam yaşı bilmiyorsanız tahmini bir değer girin; yaş yarım yaş adımlarla artar.',
  },
  {
    icon: 'gender-male-female',
    text: 'Cinsiyet, doğru yuvayı bulmayı kolaylaştırır.',
  },
];

/** 5. adım: cinsiyet, yaş ve (köpek/kedi için) sağlık durumu. */
const AnimalProfileStep = ({ form, error }: StepProps) => {
  const { values } = form;
  const isLost = isLostListing(values);
  const showHealth = hasHealthOptions(values);
  const age = values.age ?? 0;

  const changeAge = (next: number) => {
    form.setFieldValue('age', next);
    form.setFieldTouched('age');
  };

  return (
    <>
      <Text style={styles.groupLabel}>
        Cinsiyet{' '}
        {isLost ? '(isteğe bağlı)' : <Text style={styles.required}>*</Text>}
      </Text>
      <View style={styles.genderRow}>
        {GENDERS.map(gender => {
          const selected = values.gender === gender.value;
          return (
            <TouchableOpacity
              key={gender.value}
              activeOpacity={0.85}
              onPress={() => form.setFieldValue('gender', gender.value)}
              style={[
                styles.genderTile,
                selected && { backgroundColor: gender.soft, borderColor: gender.tone },
              ]}
            >
              <View style={[styles.genderIcon, { backgroundColor: gender.soft }]}>
                <Icon name={gender.icon} size={22} color={gender.tone} />
              </View>
              <Text style={styles.genderText}>{gender.label}</Text>
              {selected && <Icon name="check" size={18} color={gender.tone} />}
            </TouchableOpacity>
          );
        })}
      </View>
      {!!error('gender') && <ErrorAnchor><Text style={styles.errorText}>{error('gender')}</Text></ErrorAnchor>}

      {!isLost && (
        <ScrollSection style={styles.card}>
          <Text style={styles.fieldLabel}>
            Yaş <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={age <= MIN_AGE}
              style={[styles.stepperBtn, age <= MIN_AGE && styles.stepperBtnDisabled]}
              onPress={() => changeAge(Math.max(MIN_AGE, age - AGE_STEP))}
            >
              <Icon name="minus" size={26} color={colors.primaryStrong} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.stepperValue}>{values.age ? values.age : '—'}</Text>
              <Text style={styles.stepperUnit}>yaşında</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={age >= MAX_AGE}
              style={[styles.stepperBtn, age >= MAX_AGE && styles.stepperBtnDisabled]}
              onPress={() => changeAge(Math.min(MAX_AGE, (age || MIN_AGE) + AGE_STEP))}
            >
              <Icon name="plus" size={26} color={colors.primaryStrong} />
            </TouchableOpacity>
          </View>
          {!!error('age') && <ErrorAnchor><Text style={styles.errorText}>{error('age')}</Text></ErrorAnchor>}
        </ScrollSection>
      )}

      {showHealth && (
        <ScrollSection style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="shield-plus-outline" size={24} color={colors.primaryStrong} />
            <Text style={styles.cardTitle}>Sağlık Durumu</Text>
          </View>
          <Text style={styles.questionLabel}>Aşıları Tam mı?</Text>
          <SegmentedToggle
            value={values.vaccinated}
            onChange={value => form.setFieldValue('vaccinated', value)}
          />
          <Text style={styles.questionLabel}>Kısırlaştırılmış mı?</Text>
          <SegmentedToggle
            value={values.sterilized}
            onChange={value => form.setFieldValue('sterilized', value)}
          />
        </ScrollSection>
      )}
      {!isLost && !showHealth && <TipsCard title="Bilmek İyi Olur" tips={AGE_TIPS} />}
    </>
  );
};

export default AnimalProfileStep;
