import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Icon from '@components/Icon';
import { IconNames } from '@components/Icon/Icon';
import colors from '@utils/colors';
import styles from './ToastCard.style';

export type ToastCardType = 'success' | 'error' | 'warning' | 'info';

type ToastCardProps = {
  type: ToastCardType;
  title?: string;
  message?: string;
  onPress?: () => void;
};

// Beyaz yüzey + renkli, yumuşak simge karosu: durum yalnızca simgeyle belirtilir, kart sakin kalır.
const VARIANTS: Record<
  ToastCardType,
  { color: string; soft: string; icon: string; iconType: IconNames }
> = {
  success: {
    color: '#16A34A',
    soft: colors.successSoft,
    icon: 'checkmark-circle',
    iconType: 'ion',
  },
  error: {
    color: '#DC2626',
    soft: colors.errorSoft,
    icon: 'close-circle',
    iconType: 'ion',
  },
  warning: {
    color: '#EA7A0B',
    soft: colors.warningSoft,
    icon: 'warning',
    iconType: 'ion',
  },
  info: {
    color: '#2563EB',
    soft: colors.infoSoft,
    icon: 'information-circle',
    iconType: 'ion',
  },
};

/** Toast mesajının modern kart görünümü; `toastConfig` tarafından kullanılır. */
const ToastCard = ({ type, title, message, onPress }: ToastCardProps) => {
  const { color, soft, icon, iconType } = VARIANTS[type];
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={onPress}
        style={styles.card}
      >
        <View style={[styles.iconTile, { backgroundColor: soft }]}>
          <Icon name={icon} type={iconType} size={22} color={color} />
        </View>
        <View style={styles.texts}>
          {!!title && (
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
          )}
          {!!message && (
            <Text
              style={[styles.message, !title && styles.messageOnly]}
              numberOfLines={4}
            >
              {message}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default ToastCard;
