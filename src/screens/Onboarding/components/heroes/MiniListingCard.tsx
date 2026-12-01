import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import colors from '@utils/colors';

type MiniListingCardProps = {
  photo: ImageSourcePropType;
  badge: string;
  badgeColor: string;
  title: string;
  meta: string;
  width?: number;
  photoHeight?: number;
};

/** Uygulamadaki ilan kartının küçük bir benzeri (tanıtım görselleri için; gerçek veri içermez). */
const MiniListingCard = ({ photo, badge, badgeColor, title, meta, width = 220, photoHeight = 112 }: MiniListingCardProps) => (
  <View style={[styles.card, { width }]}>
    <View style={{ height: photoHeight }}>
      <Image source={photo} style={styles.photo} />
      <View style={[styles.badge, { backgroundColor: badgeColor }]}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    </View>
    <View style={styles.body}>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {meta}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  photo: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 },
  badgeText: { color: colors.white, fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 10 },
  body: { paddingHorizontal: 12, paddingVertical: 10 },
  title: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 12, lineHeight: 16, color: colors.textPrimary },
  meta: { marginTop: 4, fontFamily: 'Comfortaa-Medium', fontWeight: '500', fontSize: 11, color: colors.iconMuted },
});

export default MiniListingCard;
