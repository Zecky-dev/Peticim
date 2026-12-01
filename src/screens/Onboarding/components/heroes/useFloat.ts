import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Hafifçe yukarı-aşağı süzülen animasyon değeri (-amplitude ... +amplitude). `delay` ile öğeler farklı fazda süzülür.
 * Yerel sürücüyle çalışır, JS iş parçacığını meşgul etmez.
 */
export const useFloat = (amplitude = 6, duration = 2400, delay = 0) => {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [value, amplitude, duration, delay]);

  return value.interpolate({ inputRange: [0, 1], outputRange: [-amplitude, amplitude] });
};
