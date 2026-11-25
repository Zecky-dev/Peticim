import {
  View,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { useState, useEffect } from 'react';
import { Alert, Icon } from '@components';
import ScrollSection from '@components/KeyboardAwareScrollView/ScrollSection';
import colors from '@utils/colors';
import styles from './Input.style';

type CustomStyle = {
  label?: TextStyle;
  outerContainer?: ViewStyle;
  inputContainer?: ViewStyle;
  input?: TextStyle;
  errorText?: TextStyle;
};

type InputProps = {
  label?: string;
  placeholder?: string;
  customStyles?: CustomStyle;
  secureContent?: boolean;
  error?: string;
  maxLength?: number;
  value?: string;
  showCharacterCount?: boolean;
  /** 'pill': yuvarlak, beyaz, ikonlu giriş alanı (kimlik doğrulama formları gibi). */
  variant?: 'default' | 'pill';
  /** Alanın solunda gösterilen ikon (material-community adı). */
  leftIcon?: string;
} & TextInputProps;

const Input = ({
  label,
  placeholder,
  customStyles,
  error,
  secureContent = false,
  maxLength,
  value,
  showCharacterCount = false,
  variant = 'default',
  leftIcon,
  ...rest
}: InputProps) => {
  const [hidden, setHidden] = useState(secureContent);
  const [textValue, setTextValue] = useState(value || '');
  const isPill = variant === 'pill';
  useEffect(() => {
    setTextValue(value || '');
  }, [value]);

  const characterCount = textValue.length;

  const getCounterColor = () => {
    if (!maxLength) return colors.gray;
    if (characterCount >= maxLength) return colors.error;
    if (characterCount >= maxLength * 0.5) return colors.warning;
    return colors.gray;
  };

  return (
    <ScrollSection style={[styles.outerContainer, customStyles?.outerContainer]}>
      {label && (
        <Text
          style={[
            styles.label,
            isPill && styles.pillLabel,
            customStyles?.label,
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.inputContainer,
          isPill && styles.pillInputContainer,
          isPill && !!error && { borderColor: colors.error },
          customStyles?.inputContainer,
        ]}
      >
        {!!leftIcon && (
          <Icon name={leftIcon} size={22} color={colors.iconMuted} />
        )}
        <TextInput
          secureTextEntry={hidden}
          style={[styles.input, isPill && styles.pillInput, customStyles?.input]}
          placeholder={placeholder}
          placeholderTextColor={isPill ? colors.placeholder : colors.gray}
          maxLength={maxLength}
          value={value !== undefined ? value : undefined}
          onChangeText={text => {
            setTextValue(text);
            if (rest.onChangeText) rest.onChangeText(text);
          }}
          {...rest}
        />

        {secureContent && (
          <TouchableOpacity
            onPress={() => setHidden(!hidden)}
            style={styles.hideUnhideButton}
          >
            {isPill ? (
              <Icon
                name={hidden ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={hidden ? colors.iconMuted : colors.primaryStrong}
              />
            ) : (
              <Icon
                name={hidden ? 'eye-off' : 'eye'}
                size={20}
                color={colors.gray}
              />
            )}
          </TouchableOpacity>
        )}

        {maxLength && showCharacterCount && (
          <Text
            style={[styles.characterCounterText, { color: getCounterColor() }]}
          >
            {characterCount}/{maxLength}
          </Text>
        )}
      </View>

      {error && <Alert withIcon={false} message={error} />}
    </ScrollSection>
  );
};

export default Input;
