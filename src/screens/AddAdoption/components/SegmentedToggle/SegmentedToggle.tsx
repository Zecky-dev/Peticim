import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import styles from './SegmentedToggle.style';

type SegmentedToggleProps = {
  /** true: "Evet", false: "Hayır", null/undefined: seçim yok. */
  value?: boolean | null;
  onChange: (value: boolean) => void;
  yesLabel?: string;
  noLabel?: string;
};

const TRACK_PADDING = 5;

/**
 * Evet / Hayır seçimi için iki parçalı anahtar.
 * Seçili dolgu, iki seçenek arasında kayarak ve renk değiştirerek geçer.
 */
const SegmentedToggle = ({
  value,
  onChange,
  yesLabel = 'Evet',
  noLabel = 'Hayır',
}: SegmentedToggleProps) => {
  const [width, setWidth] = useState(0);
  // 0: Evet (sol), 1: Hayır (sağ)
  const position = useRef(new Animated.Value(value === false ? 1 : 0)).current;
  const visible = useRef(new Animated.Value(value == null ? 0 : 1)).current;

  useEffect(() => {
    if (value == null) {
      Animated.timing(visible, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }).start();
      return;
    }
    // İlk seçimde dolgu seçilen tarafta belirir, sonra seçimler arasında kayar.
    Animated.parallel([
      Animated.spring(position, {
        toValue: value ? 0 : 1,
        friction: 8,
        tension: 120,
        useNativeDriver: false,
      }),
      Animated.timing(visible, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  }, [value, position, visible]);

  const thumbWidth = Math.max(0, (width - TRACK_PADDING * 2) / 2);

  const renderOption = (optionValue: boolean, label: string) => {
    const selected = value === optionValue;
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onChange(optionValue)}
        style={styles.option}
      >
        {selected && (
          <Icon
            name={optionValue ? 'check' : 'close'}
            size={18}
            color={colors.white}
          />
        )}
        <Text style={[styles.label, selected && styles.labelSelected]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={styles.track}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: thumbWidth,
              opacity: visible,
              backgroundColor: position.interpolate({
                inputRange: [0, 1],
                outputRange: [colors.success, colors.error],
              }),
              transform: [
                {
                  translateX: position.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, thumbWidth],
                  }),
                },
              ],
            },
          ]}
        />
      )}
      {renderOption(true, yesLabel)}
      {renderOption(false, noLabel)}
    </View>
  );
};

export default SegmentedToggle;
