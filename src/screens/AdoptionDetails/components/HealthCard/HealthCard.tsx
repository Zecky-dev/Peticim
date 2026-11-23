import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import styles from '../../AdoptionDetails.style';

// Olumlu durumun rengi karta göre değişir (aşı: yeşil, kısırlık: mavi); olumsuz her zaman kırmızı.
const POSITIVE_TONES = {
  success: { bg: colors.successSoft, fg: '#0F7A3A' },
  info: { bg: colors.infoSoft, fg: '#0B63B8' },
};
const NEGATIVE_TONE = { bg: colors.errorSoft, fg: '#B42318' };

type HealthCardProps = {
  icon: string;
  label: string;
  positive: boolean;
  tone?: keyof typeof POSITIVE_TONES;
};

/** "Aşılı / Kısırlaştırılmış" gibi evet-hayır sağlık bilgisi kartı. */
const HealthCard = ({ icon, label, positive, tone = 'success' }: HealthCardProps) => {
  const { bg, fg } = positive ? POSITIVE_TONES[tone] : NEGATIVE_TONE;
  return (
    <View style={styles.healthCard}>
      <View style={[styles.infoIcon, { backgroundColor: bg }]}>
        <Icon name={icon} size={20} color={fg} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoBoxLabel}>{label}</Text>
        <Text style={[styles.infoBoxValue, { color: fg }]}>
          {positive ? 'Evet' : 'Hayır'}
        </Text>
      </View>
    </View>
  );
};

export default HealthCard;
