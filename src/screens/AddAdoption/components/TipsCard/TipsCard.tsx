import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import styles from '../../AddAdoption.style';

type TipsCardProps = { title: string; tips: { icon: string; text: string }[] };

/** Adımın altında boş kalan alanı dolduran kısa ipucu kartı. */
const TipsCard = ({ title, tips }: TipsCardProps) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {tips.map(tip => (
      <View key={tip.icon} style={styles.tipRow}>
        <View style={styles.tipIcon}>
          <Icon name={tip.icon} size={20} color={colors.primaryStrong} />
        </View>
        <Text style={styles.tipText}>{tip.text}</Text>
      </View>
    ))}
  </View>
);

export default TipsCard;
