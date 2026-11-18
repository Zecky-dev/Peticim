import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Icon from '../Icon';
import { IconNames } from '../Icon/Icon';
import colors from '@utils/colors';
import styles from './ToastCard.style';

export type ToastCardType = 'success' | 'error' | 'warning' | 'info';

type ToastCardProps = {
  type: ToastCardType;
  title?: string;
  message?: string;
  onPress?: () => void;
};

const VARIANTS: Record<
  ToastCardType,
  { color: string; icon: string; iconType: IconNames }
> = {
  success: { color: colors.success, icon: 'checkmark', iconType: 'ion' },
  error: { color: colors.error, icon: 'close', iconType: 'ion' },
  warning: { color: colors.warning, icon: 'alert', iconType: 'ion' },
  info: { color: colors.info, icon: 'information', iconType: 'ion' },
};

// Başlıklar, açık zemin üzerinde okunaklı olsun diye ana renklerin koyu tonudur.
const TITLE_COLORS: Record<ToastCardType, string> = {
  success: '#0F7A3A',
  error: '#B42318',
  warning: '#B54708',
  info: '#0B5CAD',
};

// Opak açık zeminler (saydam olursa arkadaki içerik görünür).
const SOFT_COLORS: Record<ToastCardType, string> = {
  success: '#E8FAF0',
  error: '#FDECEA',
  warning: '#FFF3E6',
  info: '#E6F2FD',
};

/** Toast mesajının modern kart görünümü; `toastConfig` tarafından kullanılır. */
const ToastCard = ({ type, title, message, onPress }: ToastCardProps) => {
  const { color, icon, iconType } = VARIANTS[type];
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={[
          styles.card,
          { backgroundColor: SOFT_COLORS[type], borderColor: `${color}99` },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: color }]}>
          <Icon name={icon} type={iconType} size={22} color={colors.white} />
        </View>
        <View style={styles.texts}>
          {!!title && (
            <Text
              style={[styles.title, { color: TITLE_COLORS[type] }]}
              numberOfLines={2}
            >
              {title}
            </Text>
          )}
          {!!message && (
            <Text style={styles.message} numberOfLines={4}>
              {message}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default ToastCard;
