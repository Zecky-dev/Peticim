import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import styles from '../../Profile.style';

type MenuItemProps = {
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
  titleColor?: string;
  chevronColor?: string;
  /** Sağ taraftaki özel içerik (verilmezse, dokunulabilirse ok simgesi). */
  right?: React.ReactNode;
};

/** Profil menüsündeki tek satır. */
const MenuItem = ({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
  titleColor = colors.textPrimary,
  chevronColor = colors.textPrimary,
  right,
}: MenuItemProps) => (
  <TouchableOpacity
    activeOpacity={onPress ? 0.8 : 1}
    onPress={onPress}
    style={styles.menuCard}
  >
    <View style={[styles.menuIcon, { backgroundColor: iconBg }]}>
      <Icon name={icon} size={22} color={iconColor} />
    </View>
    <View style={styles.menuTexts}>
      <Text style={[styles.menuTitle, { color: titleColor }]}>{title}</Text>
      <Text style={styles.menuSub}>{subtitle}</Text>
    </View>
    {right ??
      (onPress && <Icon name="chevron-right" size={22} color={chevronColor} />)}
  </TouchableOpacity>
);

export default MenuItem;
