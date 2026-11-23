import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import type { ListingType } from 'types/listing';
import TipsCard from '../TipsCard';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

const OPTIONS: {
  type: ListingType;
  icon: string;
  title: string;
  sub: string;
  tone: string;
  soft: string;
}[] = [
  {
    type: 'adoption',
    icon: 'hand-heart',
    title: 'Sahiplendirme İlanı',
    sub: 'Yuva arayan bir dostumuz için ilan veriyorum.',
    tone: colors.primaryStrong,
    soft: colors.primarySoft,
  },
  {
    type: 'lost',
    icon: 'magnify',
    title: 'Kayıp İlanı',
    sub: 'Kaybolan evcil hayvanımı arıyorum.',
    tone: colors.error,
    soft: colors.errorSoft,
  },
];

const LOST_TIPS = [
  { icon: 'camera-outline', text: 'Dostunuzun net ve güncel fotoğraflarını ekleyin.' },
  { icon: 'map-marker-outline', text: 'En son görüldüğü bölgeyi konum olarak seçin.' },
  {
    icon: 'phone-outline',
    text: 'Size hızlı ulaşılabilmesi için telefon numaranızı doğru girin.',
  },
];

const ADOPTION_TIPS = [
  { icon: 'home-heart', text: 'Sahiplendirme: yeni bir yuva arayan hayvanlar için.' },
  { icon: 'magnify', text: 'Kayıp: sahibinden ayrılmış hayvanın bulunması için.' },
];

/** 1. adım: sahiplendirme mi, kayıp ilanı mı. */
const ListingTypeStep = ({ form }: StepProps) => {
  const isLost = form.values.listingType === 'lost';
  return (
    <>
      {OPTIONS.map(option => {
        const selected = form.values.listingType === option.type;
        return (
          <TouchableOpacity
            key={option.type}
            activeOpacity={0.85}
            onPress={() => form.setFieldValue('listingType', option.type)}
            style={[
              styles.typeChoice,
              selected && { borderColor: option.tone, backgroundColor: option.soft },
            ]}
          >
            <View
              style={[
                styles.typeChoiceIcon,
                { backgroundColor: selected ? colors.white : option.soft },
              ]}
            >
              <Icon name={option.icon} size={30} color={option.tone} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.typeChoiceTitle}>{option.title}</Text>
              <Text style={styles.cardSub}>{option.sub}</Text>
            </View>
            <View
              style={[
                styles.typeChoiceRadio,
                selected && { backgroundColor: option.tone, borderColor: option.tone },
              ]}
            >
              {selected && <Icon name="check" size={16} color={colors.white} />}
            </View>
          </TouchableOpacity>
        );
      })}
      <TipsCard
        title={isLost ? 'Kayıp İlanı İçin' : 'Hangisini Seçmeliyim?'}
        tips={isLost ? LOST_TIPS : ADOPTION_TIPS}
      />
    </>
  );
};

export default ListingTypeStep;
