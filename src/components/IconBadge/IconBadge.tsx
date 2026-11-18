import React from 'react';
import { View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import styles from './IconBadge.style';

type IconBadgeProps = {
  name: string;
  /** Icon bileşeninin desteklediği ikon seti. Varsayılan: material-community. */
  type?: React.ComponentProps<typeof Icon>['type'];
  size?: number;
};

/** Yumuşak mor zeminli, yuvarlak köşeli ikon kutusu. */
const IconBadge = ({ name, type, size = 58 }: IconBadgeProps) => (
  <View
    style={[
      styles.container,
      { width: size, height: size, borderRadius: size * 0.31 },
    ]}
  >
    <Icon name={name} type={type} size={size * 0.55} color={colors.primaryStrong} />
  </View>
);

export default IconBadge;
