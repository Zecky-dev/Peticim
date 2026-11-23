import React from 'react';

import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import EvilIcon from 'react-native-vector-icons/EvilIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import IonIcon from 'react-native-vector-icons/Ionicons';
import FeatherIcon from 'react-native-vector-icons/Feather';
import OctIcon from 'react-native-vector-icons/Octicons';

export type IconNames =
  | 'material'
  | 'material-community'
  | 'fontawesome'
  | 'evil'
  | 'antdesign'
  | 'ion'
  | 'feather'
  | 'oct';

export type IconProps = {
  type?: IconNames;
  name: string;
  color?: string;
  size?: number;
};

type VectorIcon = React.ComponentType<Omit<IconProps, 'type'>>;

// Her ikon kütüphanesi kendi ad birleşimini (union) tipler; burada ad serbest string olarak kullanılır.
const ICON_SETS = {
  material: MaterialIcon,
  'material-community': MaterialCommunityIcon,
  fontawesome: FontAwesomeIcon,
  evil: EvilIcon,
  antdesign: AntDesign,
  ion: IonIcon,
  feather: FeatherIcon,
  oct: OctIcon,
} as unknown as Record<IconNames, VectorIcon>;

const Icon = ({
  type = 'material-community',
  name,
  color = 'black',
  size = 16,
}: IconProps) => {
  const IconComponent = ICON_SETS[type] ?? MaterialCommunityIcon;
  return <IconComponent name={name} color={color} size={size} />;
};

export default Icon;
