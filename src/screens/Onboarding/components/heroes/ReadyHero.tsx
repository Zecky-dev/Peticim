import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import { useFloat } from './useFloat';

const ITEMS = [
  { icon: 'heart-outline', tint: colors.primaryStrong, soft: colors.primarySoft, title: 'Sahiplendirme ilanı ver', sub: 'Yeni bir yuva bul' },
  { icon: 'search', tint: colors.error, soft: colors.errorSoft, title: 'Kayıp ilanı paylaş', sub: 'Dostuna kavuş' },
  { icon: 'location-outline', tint: colors.info, soft: colors.infoSoft, title: 'Yakındaki ilanlara göz at', sub: 'Sana en yakın olanlar' },
] as const;

/** Bitiş: uygulamada yapılabilecek üç şeyi listeleyen kart. */
const ReadyHero = () => {
  const float = useFloat(5, 2700);

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.card, { transform: [{ translateY: float }] }]}>
        {ITEMS.map((item, i) => (
          <View key={item.title} style={[styles.item, i > 0 && styles.divider]}>
            <View style={[styles.icon, { backgroundColor: item.soft }]}>
              <Icon name={item.icon} type="ion" size={22} color={item.tint} />
            </View>
            <View style={styles.text}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.sub}>{item.sub}</Text>
            </View>
            <Icon name="chevron-forward" type="ion" size={18} color={colors.placeholder} />
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { width: 300, height: 300, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: 288,
    borderRadius: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 9,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 16 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  icon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 14, color: colors.textPrimary },
  sub: { marginTop: 3, fontFamily: 'Comfortaa-Medium', fontWeight: '500', fontSize: 12, color: colors.iconMuted },
});

export default ReadyHero;
