import React from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import colors from '@utils/colors';
import { useFloat } from './useFloat';

const appIcon = require('@assets/images/logo_icon.png');

type BannerProps = {
  title: string;
  body: string;
  time?: string;
  style?: object;
};

/** Telefonun bildirim bandı görünümünde örnek bildirim (gerçek veri içermez). */
const Banner = ({ title, body, time = 'şimdi', style }: BannerProps) => (
  <Animated.View style={[styles.banner, style]}>
    <Image source={appIcon} style={styles.appIcon} />
    <View style={styles.text}>
      <View style={styles.row}>
        <Text style={styles.app}>PETICIM</Text>
        <Text style={styles.time}>{time}</Text>
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.body} numberOfLines={1}>
        {body}
      </Text>
    </View>
  </Animated.View>
);

/** Bildirim: derinlik veren, üst üste dizilmiş üç bildirim bandı. */
const NotificationsHero = () => {
  const floatA = useFloat(4, 2600);
  const floatB = useFloat(4, 2900, 400);
  const floatC = useFloat(3, 3200, 800);

  return (
    <View style={styles.root}>
      <Banner
        title="Yakınında kayıp ilanı"
        body="Sultan papağanı aranıyor · 2,1 km"
        time="2 dk"
        style={[styles.third, { transform: [{ translateY: floatC }, { scale: 0.88 }] }]}
      />
      <Banner
        title="Yeni sahiplendirme ilanı"
        body="Border Collie · 1,2 km"
        time="1 dk"
        style={[styles.second, { transform: [{ translateY: floatB }, { scale: 0.94 }] }]}
      />
      <Banner
        title="İlanınız onaylandı"
        body="Artık herkes görebilir."
        style={[styles.first, { transform: [{ translateY: floatA }] }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { width: 300, height: 300 },
  banner: {
    position: 'absolute',
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  first: { top: 150 },
  second: { top: 84 },
  third: { top: 22 },
  appIcon: { width: 42, height: 42, borderRadius: 10 },
  text: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  app: { fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 9, letterSpacing: 0.8, color: colors.iconMuted },
  time: { fontFamily: 'Comfortaa-Medium', fontWeight: '500', fontSize: 10, color: colors.iconMuted },
  title: { marginTop: 2, fontFamily: 'Comfortaa-Bold', fontWeight: '700', fontSize: 13, color: colors.textPrimary },
  body: { marginTop: 2, fontFamily: 'Comfortaa-Medium', fontWeight: '500', fontSize: 11, color: colors.textSecondary },
});

export default NotificationsHero;
