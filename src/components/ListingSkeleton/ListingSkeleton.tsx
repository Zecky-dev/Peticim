import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import colors from '@utils/colors';

/** İlan kartı şeklinde, nabız gibi yanıp sönen yükleme iskeleti. */
const ListingSkeleton = () => {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { opacity }]}>
      <View style={styles.image} />
      <View style={styles.body}>
        <View style={[styles.line, { width: '70%', height: 16 }]} />
        <View style={[styles.line, { width: '40%' }]} />
        <View style={[styles.line, { width: '95%' }]} />
        <View style={styles.row}>
          <View style={[styles.chip, { width: 90 }]} />
          <View style={[styles.chip, { width: 110 }]} />
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { height: 180, backgroundColor: '#E7EAF3' },
  body: { padding: 12, gap: 8 },
  line: { height: 12, borderRadius: 6, backgroundColor: '#E7EAF3' },
  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: { height: 22, borderRadius: 11, backgroundColor: '#E7EAF3' },
});

export default ListingSkeleton;
