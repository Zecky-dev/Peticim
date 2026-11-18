import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import styles from './Checkbox.style';
import Icon from '@components/Icon';
import colors from '@utils/colors';

type CheckboxProps = {
  /** Metin ya da özel içerik (ör. bağlantılar içeren iç içe <Text>). */
  label: React.ReactNode;
  checked: boolean;
  onCheckChange: (newValue: boolean) => void;
  labelColor?: string;
  /** 'large': büyük, beyaz zeminli kutu; işaretlenince dolgulu. */
  variant?: 'default' | 'large';
};

const Checkbox = ({
  label,
  checked,
  onCheckChange,
  labelColor,
  variant = 'default',
}: CheckboxProps) => {
  const large = variant === 'large';
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onCheckChange(!checked)}
      style={[styles.container, large && styles.containerLarge]}
    >
      <View
        style={[
          styles.checkboxButton,
          large && styles.checkboxButtonLarge,
          large && checked && styles.checkboxButtonLargeChecked,
        ]}
      >
        {checked && (
          <Icon
            name="checkmark"
            type="ion"
            color={large ? colors.white : colors.primary}
            size={large ? 18 : 12}
          />
        )}
      </View>
      {typeof label === 'string' ? (
        <Text
          style={[
            styles.checkboxLabel,
            large && styles.checkboxLabelLarge,
            { color: labelColor || '#000' },
          ]}
        >
          {label}
        </Text>
      ) : (
        <View style={styles.labelContainer}>{label}</View>
      )}
    </TouchableOpacity>
  );
};

export default Checkbox;
