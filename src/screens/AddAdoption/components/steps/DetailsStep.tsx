import React from 'react';
import { Text, View } from 'react-native';
import {
  Input,
  ScrollSection,
} from '@components';
import TipsCard from '../TipsCard';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

const TITLE_MAX = 48;
const DESCRIPTION_MAX = 500;

const inputStyles = {
  inputContainer: styles.fieldContainer,
  input: styles.fieldInput,
};

const DESCRIPTION_TIPS = [
  {
    icon: 'emoticon-happy-outline',
    text: 'Karakteri ve alışkanlıkları (uysal, oyuncu, sakin).',
  },
  {
    icon: 'shield-check-outline',
    text: 'Sağlık durumu, aşı ve kısırlaştırma bilgisi.',
  },
  {
    icon: 'home-heart',
    text: 'Nasıl bir yuva aradığınız ve varsa sahiplenme koşulları.',
  },
];

type LabelProps = { label: string; length: number; max: number };

const FieldLabel = ({ label, length, max }: LabelProps) => (
  <View style={styles.labelRow}>
    <Text style={styles.fieldLabel}>
      {label} <Text style={styles.required}>*</Text>
    </Text>
    <View style={styles.countPill}>
      <Text style={styles.countPillText}>
        {length}/{max}
      </Text>
    </View>
  </View>
);

/** 3. adım: başlık ve açıklama. */
const DetailsStep = ({ form, error }: StepProps) => (
  <>
    <ScrollSection style={styles.card}>
      <FieldLabel label="İlan Başlığı" length={form.values.title.length} max={TITLE_MAX} />
      <Input
        placeholder="Örn: 2 Yaşında Uysal Tekir Kızımıza Yuva Arıyoruz"
        value={form.values.title}
        maxLength={TITLE_MAX}
        onChangeText={text => form.setFieldValue('title', text)}
        onBlur={() => form.setFieldTouched('title')}
        error={error('title')}
        customStyles={inputStyles}
      />
    </ScrollSection>

    <ScrollSection style={styles.card}>
      <FieldLabel
        label="İlan Açıklaması"
        length={form.values.description.length}
        max={DESCRIPTION_MAX}
      />
      <Input
        placeholder="Hayvan hakkında açıklama..."
        multiline
        value={form.values.description}
        maxLength={DESCRIPTION_MAX}
        onChangeText={text => form.setFieldValue('description', text)}
        onBlur={() => form.setFieldTouched('description')}
        error={error('description')}
        customStyles={{
          inputContainer: styles.fieldContainer,
          input: { ...styles.fieldInput, minHeight: 150, textAlignVertical: 'top' },
        }}
      />
    </ScrollSection>
    <TipsCard title="Açıklamada Neler Olsun?" tips={DESCRIPTION_TIPS} />
  </>
);

export default DetailsStep;
