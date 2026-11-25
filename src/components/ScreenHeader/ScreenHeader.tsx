import React from 'react';
import { Text, View } from 'react-native';
import { useTopInset } from '@hooks/useTopInset';
import CircleButton from '@components/CircleButton';
import colors from '@utils/colors';
import styles from './ScreenHeader.style';

type ScreenHeaderProps = {
  title: string;
  /** Verilmezse navigation.goBack() çalışır. */
  onBackPress?: () => void;
};

/** Geri düğmesi ve ortalanmış başlıktan oluşan, güvenli alanı hesaba katan ekran başlığı. */
const ScreenHeader = ({ title, onBackPress }: ScreenHeaderProps) => {
  const topInset = useTopInset(8);
  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <CircleButton
        iconName="arrow-left"
        iconColor={colors.textPrimary}
        iconSize={26}
        size={32}
        onPress={onBackPress}
      />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.spacer} />
    </View>
  );
};

export default ScreenHeader;
