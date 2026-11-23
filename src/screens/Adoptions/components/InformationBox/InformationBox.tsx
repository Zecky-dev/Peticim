import React, { useRef, useState, useEffect } from 'react';
import { Animated, View, Text, TouchableOpacity } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import styles from './InformationBox.style';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reportError } from '@utils/errors';

const DISMISS_KEY = 'info_box_dismissed';

const InformationBox = () => {
  const [visible, setVisible] = useState(true);
  const animation = useRef(new Animated.Value(1)).current;

  // Uygulama açıldığında dismiss state'i kontrol et
  useEffect(() => {
    AsyncStorage.getItem(DISMISS_KEY)
      .then(dismissed => dismissed === 'true' && setVisible(false))
      .catch(error => reportError(error, 'InformationBox.read'));
  }, []);

  const closeBox = () => {
    Animated.timing(animation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      // Dismiss state'i AsyncStorage'a kaydet
      AsyncStorage.setItem(DISMISS_KEY, 'true').catch(error =>
        reportError(error, 'InformationBox.save'),
      );
    });
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: animation,
          transform: [
            {
              scale: animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.95, 1],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.iconCircle}>
        <Icon name="shield-checkmark" size={17} color={colors.white} type="ion" />
      </View>
      <View style={styles.content}>
        <Text style={styles.headerText}>Ücretli Sahiplendirme Yasaktır</Text>
        <Text style={styles.text}>
          Peticim'de ücret veya kapora talep etmek kesinlikle yasaktır. Ücret
          talep eden ilanları lütfen bildirin.
        </Text>
      </View>
      <TouchableOpacity onPress={closeBox} style={styles.closeButton}>
        <Icon name="close" color={colors.info} type="ion" size={20} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default InformationBox;
