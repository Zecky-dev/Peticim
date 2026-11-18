import React from 'react';
import {
  TouchableOpacity,
  Text,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import colors from '@utils/colors';
import styles from './Button.style';

type ButtonProps = {
  /** Etiketin solunda gösterilen ikon. */
  icon?: React.ReactNode;
  /** Etiketin sağında gösterilen ikon (ör. ok). */
  rightIcon?: React.ReactNode;
  label: string;
  backgroundColor?: string;
  labelColor?: string;
  additionalStyles?: {
    container?: ViewStyle;
    label?: TextStyle;
  };
  disabled?: boolean;
  outline?: boolean;
  /** 'pill': tam yuvarlak, yüksek ve gölgeli ana eylem düğmesi. */
  shape?: 'default' | 'pill';
} & TouchableOpacityProps;

const Button = ({
  label,
  icon,
  rightIcon,
  labelColor = colors.white,
  backgroundColor = colors.primary,
  additionalStyles,
  outline,
  shape = 'default',
  disabled = false,
  ...rest
}: ButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        shape === 'pill' && [styles.pill, { shadowColor: backgroundColor }],
        additionalStyles?.container,
        { backgroundColor: outline ? 'transparent' : backgroundColor },
        outline && { borderColor: backgroundColor, borderWidth: 1 },
        disabled && { opacity: 0.5 },
      ]}
      activeOpacity={0.8}
      disabled={disabled}
      {...rest}
    >
      {icon && icon}
      <Text
        style={[
          styles.label,
          additionalStyles?.label,
          { color: outline ? backgroundColor : labelColor },
        ]}
      >
        {label}
      </Text>
      {rightIcon && rightIcon}
    </TouchableOpacity>
  );
};

export default Button;
